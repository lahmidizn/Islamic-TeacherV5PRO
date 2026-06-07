import sys, os
BASE = r'C:\Users\JAAFAR\AppData\Local\Temp\opencode\smart-gold-trader\backend'
sys.path.insert(0, BASE)
files = [
    'market-data/main.py',
    'signal-engine/main.py',
    'risk-engine/main.py',
    'gateway/main.py',
    'shared/database.py',
    'shared/models.py',
    'shared/repositories.py',
    'shared/db_api.py',
    'shared/deps.py',
]
all_ok = True
for f in files:
    path = os.path.join(BASE, f)
    try:
        compile(open(path, encoding='utf-8').read(), f, 'exec')
        print(f'  OK: {f}')
    except SyntaxError as e:
        print(f'  FAIL: {f}: {e}')
        all_ok = False
sys.exit(0 if all_ok else 1)
