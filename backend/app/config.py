import os

TVR_SOURCE = os.environ.get("TVR_SOURCE", "fake")
HELIOS_HOST = os.environ.get("HELIOS_HOST", "127.0.0.1")
HELIOS_PORT = int(os.environ.get("HELIOS_PORT", 5055))