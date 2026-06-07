import httpx, asyncio, subprocess, os, time, signal

BACKEND = r'C:\Users\JAAFAR\AppData\Local\Temp\opencode\smart-gold-trader\backend'
PYTHON = r'C:\Users\JAAFAR\AppData\Local\Programs\Python\Python312\python.exe'
PORTS = {"md": 8011, "se": 8012, "re": 8013, "gw": 8010}

async def wait_port(port, timeout=15):
    start = time.time()
    while time.time() - start < timeout:
        try:
            async with httpx.AsyncClient() as c:
                r = await c.get(f'http://localhost:{port}/health', timeout=2)
                if r.status_code == 200: return True
        except: pass
        await asyncio.sleep(0.5)
    return False

async def main():
    print("Starting services on alternate ports...")
    procs = []
    for name, port, file in [
        ("market-data", PORTS["md"], "market-data.main:app"),
        ("signal-engine", PORTS["se"], "signal-engine.main:app"),
        ("risk-engine", PORTS["re"], "risk-engine.main:app"),
        ("gateway", PORTS["gw"], "gateway.main:app"),
    ]:
        p = subprocess.Popen(
            [PYTHON, "-m", "uvicorn", file, "--host", "0.0.0.0", f"--port={port}", "--log-level=error"],
            cwd=BACKEND, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        procs.append((name, p))
        print(f"  Started {name} (PID {p.pid}) on port {port}")

    print("Waiting for services...")
    for name, port in [("md", PORTS["md"]), ("se", PORTS["se"]), ("re", PORTS["re"]), ("gw", PORTS["gw"])]:
        ok = await wait_port(port)
        print(f"  {name} port {port}: {'ready' if ok else 'FAILED'}")

    async with httpx.AsyncClient() as c:
        # 1. signals/tradable
        r = await c.get(f'http://localhost:{PORTS["se"]}/api/v1/signals/tradable', timeout=5)
        print(f'\n1. /signals/tradable [{r.status_code}]: {r.text[:300]}')

        # 2. position-size
        r = await c.get(f'http://localhost:{PORTS["re"]}/api/v1/position-size?symbol=XAUUSD&entry_price=2350&stop_loss=2330&risk_percent=0.01', timeout=5)
        print(f'\n2. /position-size [{r.status_code}]: {r.text[:300]}')

        # 3. full-scan via gateway
        r = await c.get(f'http://localhost:{PORTS["gw"]}/api/v1/full-scan', timeout=5)
        print(f'\n3. /full-scan [{r.status_code}]: {r.text[:400]}')

        # 4. INVALID signal
        r = await c.get(f'http://localhost:{PORTS["se"]}/api/v1/signals/INVALID', timeout=5)
        print(f'\n4. /signals/INVALID [{r.status_code}]: {r.text[:200]}')

    for name, p in procs:
        p.terminate()
    print("\nDone")

asyncio.run(main())
