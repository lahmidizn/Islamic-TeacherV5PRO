import sys, os
root = r'C:\Users\JAAFAR\AppData\Local\Temp\opencode\smart-gold-trader\backend'
for dirpath, dirnames, filenames in os.walk(root):
    for fn in filenames:
        if fn.endswith('.py'):
            path = os.path.join(dirpath, fn)
            with open(path, 'r', encoding='utf-8') as f:
                lines = f.readlines()
            found = False
            for i, line in enumerate(lines, 1):
                for c in line:
                    if ord(c) > 127:
                        sys.stdout.write(f'{path}:L{i}: U+{ord(c):04X}\n')
                        found = True
                        break
                if found:
                    break
sys.stdout.write('SCAN DONE\n')
