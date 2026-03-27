import re
import math

COMMON_PASSWORDS = [
    'password', '123456', 'qwerty', 'abc123', 'letmein',
    'welcome', 'admin', 'monkey', 'dragon', 'master',
    'sunshine', 'princess', 'football', 'shadow', 'superman',
    'michael', 'password1', 'iloveyou'
]

def calculate_entropy(password):
    pool = 0
    if re.search(r'[a-z]', password): pool += 26
    if re.search(r'[A-Z]', password): pool += 26
    if re.search(r'[0-9]', password): pool += 10
    if re.search(r'[^a-zA-Z0-9]', password): pool += 32
    entropy = len(password) * math.log2(pool) if pool > 0 else 0
    return round(entropy), pool

def crack_time(entropy):
    guesses_per_sec = 1e10
    secs = (2 ** entropy) / guesses_per_sec
    if secs < 60:           return 'instant'
    if secs < 3600:         return f'{round(secs / 60)} minutes'
    if secs < 86400:        return f'{round(secs / 3600)} hours'
    if secs < 31536000:     return f'{round(secs / 86400)} days'
    if secs < 3153600000:   return f'{round(secs / 31536000)} years'
    return 'centuries'

def check_password(password):
    has_lower  = bool(re.search(r'[a-z]', password))
    has_upper  = bool(re.search(r'[A-Z]', password))
    has_digit  = bool(re.search(r'[0-9]', password))
    has_symbol = bool(re.search(r'[^a-zA-Z0-9]', password))
    length     = len(password)
    is_common  = password.lower() in COMMON_PASSWORDS
    no_repeat  = not bool(re.search(r'(.)\1{2,}', password))

    score = 0
    if length >= 8:   score += 1
    if length >= 12:  score += 1
    if length >= 16:  score += 1
    if has_lower:     score += 1
    if has_upper:     score += 1
    if has_digit:     score += 1
    if has_symbol:    score += 1
    if no_repeat:     score += 1
    if not is_common: score += 1

    if is_common:
        score = min(score, 1)

    if score <= 2:   strength = 'Very weak'
    elif score <= 4: strength = 'Weak'
    elif score <= 6: strength = 'Moderate'
    elif score <= 7: strength = 'Strong'
    else:            strength = 'Very strong'

    entropy, pool = calculate_entropy(password)

    tips = []
    if not has_lower:  tips.append('Add lowercase letters (a-z)')
    if not has_upper:  tips.append('Add uppercase letters (A-Z)')
    if not has_digit:  tips.append('Include at least one number')
    if not has_symbol: tips.append('Use special characters: @, #, !, $')
    if length < 12:    tips.append('Make it at least 12 characters long')
    if not no_repeat:  tips.append('Avoid repeating characters (e.g. "aaa")')
    if is_common:      tips.append('Avoid common passwords')
    if length < 16 and score > 5:
                       tips.append('Extend to 16+ characters for best security')

    return {
        'password':   password,
        'strength':   strength,
        'score':      score,
        'entropy':    f'{entropy} bits',
        'crack_time': crack_time(entropy),
        'pool_size':  pool,
        'checks': {
            'lowercase':    has_lower,
            'uppercase':    has_upper,
            'digits':       has_digit,
            'symbols':      has_symbol,
            '12+ chars':    length >= 12,
            '16+ chars':    length >= 16,
            'no repeats':   no_repeat,
            'not common':   not is_common,
        },
        'tips': tips
    }

def main():
    print('=== Password Strength Checker ===\n')
    while True:
        pwd = input('Enter a password to check (or "quit" to exit): ')
        if pwd.lower() == 'quit':
            break
        result = check_password(pwd)
        print(f'\nStrength:   {result["strength"]} ({result["score"]}/9)')
        print(f'Entropy:    {result["entropy"]}')
        print(f'Crack time: {result["crack_time"]}')
        print(f'Char pool:  {result["pool_size"]}')
        print('\nChecks:')
        for k, v in result['checks'].items():
            status = 'PASS' if v else 'FAIL'
            print(f'  [{status}] {k}')
        if result['tips']:
            print('\nSuggestions:')
            for tip in result['tips']:
                print(f'  · {tip}')
        print()

if __name__ == '__main__':
    main()