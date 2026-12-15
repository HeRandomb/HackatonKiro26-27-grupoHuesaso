# Bugfix Requirements Document

## Introduction

Al seguir las instrucciones del Readme (`.\.venv\Scripts\python run.py`) la aplicación no arranca y `http://127.0.0.1:5000` rechaza la conexión. La causa es que la carpeta `.venv` existente se creó en otro equipo: su `pyvenv.cfg` apunta a `C:\Users\JMartinezF\AppData\Local\Programs\Python\Python312\python.exe`, que no existe en este equipo. Al ejecutar `.venv\Scripts\python.exe` Windows responde "No Python at ...", el servidor Flask nunca se inicia y el navegador muestra el error de conexión.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN el usuario ejecuta `.\.venv\Scripts\python run.py` en este equipo THEN the system falla con "No Python at 'C:\Users\JMartinezF\AppData\Local\Programs\Python\Python312\python.exe'" y no inicia el servidor.

1.2 WHEN el usuario abre `http://127.0.0.1:5000` o `http://localhost:5000` sin servidor iniciado THEN the system muestra un error de conexión rechazada en el navegador.

1.3 WHEN el usuario ejecuta `.\.venv\Scripts\python -m pytest -q` THEN the system falla con el mismo error de intérprete inexistente.

### Expected Behavior (Correct)

2.1 WHEN el usuario ejecuta el comando de arranque documentado en este equipo THEN the system SHALL iniciar el servidor Flask en `127.0.0.1:5000` sin errores de intérprete.

2.2 WHEN el usuario abre `http://127.0.0.1:5000` con el servidor iniciado THEN the system SHALL responder con la lista de donantes (redirección desde `/`).

2.3 WHEN el usuario ejecuta `.\.venv\Scripts\python -m pytest -q` THEN the system SHALL ejecutar la batería de pruebas con el intérprete del entorno virtual local.

2.4 WHEN el entorno virtual existente apunta a un intérprete que no existe THEN the Readme SHALL indicar cómo recrearlo (borrar `.venv`, `python -m venv .venv`, instalar `requirements.txt`).

### Unchanged Behavior (Regression Prevention)

3.1 WHEN el servidor se inicia THEN the system SHALL CONTINUE TO escuchar solo en `127.0.0.1` con `debug=False`.

3.2 WHEN se ejecuta la aplicación THEN the system SHALL CONTINUE TO conservar la base de datos y la clave secreta existentes en `instance/`.

3.3 WHEN se versiona el proyecto THEN the system SHALL CONTINUE TO excluir `.venv` del control de versiones.

3.4 WHEN se ejecutan las pruebas existentes en el entorno recreado THEN the system SHALL CONTINUE TO pasar con los mismos resultados que antes.
