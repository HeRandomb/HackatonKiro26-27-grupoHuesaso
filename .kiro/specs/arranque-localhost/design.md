# Bugfix Design: Arranque en localhost

## Overview

El servidor no arranca porque `.venv` contiene un `pyvenv.cfg` creado en otro equipo. El launcher `.venv\Scripts\python.exe` busca ese intérprete, no lo encuentra y termina con "No Python at ...". El código de la aplicación (`run.py`, `app/__init__.py`) no tiene el defecto.

Decisión: recrear el entorno virtual local con un Python instalado en este equipo y reinstalar `requirements.txt`. No se modifica código de la aplicación. Se añade una nota en el Readme. `.venv` está ignorado por git, así que la recreación no afecta al repositorio.

## Glossary

- **Bug_Condition (C)**: el `pyvenv.cfg` de `.venv` apunta a un intérprete que no existe.
- **Property (P)**: con un entorno válido, `run.py` inicia el servidor en `127.0.0.1:5000`.
- **Preservation**: comportamiento de la aplicación, `instance/` y `.gitignore` sin cambios.
- **pyvenv.cfg**: fichero del entorno virtual que guarda la ruta del intérprete base.

## Bug Details

### Bug Condition

El defecto aparece cuando el intérprete base registrado en `.venv\pyvenv.cfg` no existe en el equipo actual.

```
FUNCTION isBugCondition(env)
  INPUT: env, el entorno virtual del proyecto
  RETURN NOT fileExists(env.pyvenv.cfg.executable)
END FUNCTION
```

### Examples

- Actual: `home = C:\Users\JMartinezF\AppData\Local\Programs\Python\Python312`, que no existe en `C:\Users\Usuario`. Resultado: "No Python at ..." y conexión rechazada en el navegador.
- Esperado: tras recrear `.venv` con `py -3.12`, `.venv\Scripts\python run.py` sirve la aplicación.

## Expected Behavior

Para todo entorno con `isBugCondition` verdadero, tras la corrección `.venv\Scripts\python run.py` inicia el servidor en `127.0.0.1:5000`, `GET /` redirige a la lista de donantes y `pytest` se ejecuta con el intérprete local (requisitos 2.1 a 2.4).

## Hypothesized Root Cause

1. El `.venv` se creó en otro PC (`C:\Users\JMartinezF\HackatonKiro26-27-grupoHuesaso\.venv`) y se copió a este equipo. Confirmado por `pyvenv.cfg` y por el mensaje "No Python at ...".
2. Descartado: fallo del código Flask. `run.py` usa `host="127.0.0.1"`, `port=5000` y la fábrica `create_app` no tiene dependencias de red.
3. Pendiente de verificar tras recrear: que el puerto 5000 esté libre.

## Fix Implementation

### Changes Required

- `.venv/` (local, no versionado): eliminar y recrear con `py -3.12 -m venv .venv` (alternativas 3.11 o 3.14, según `py -0p`); instalar con `.\.venv\Scripts\python -m pip install -r requirements.txt`.
- `Readme.md`, sección Instalación: añadir un aviso de que, si aparece "No Python at ...", se debe borrar `.venv` y recrearlo con esos pasos.
- `run.py`, `app/`, `instance/`: sin cambios.

### Error Handling

- Si `py -3.12 -m venv .venv` falla, usar otra versión de `py -0p`.
- Si el puerto 5000 está ocupado, `run.py` falla con dirección en uso; liberar el puerto (fuera de este alcance cambiarlo).

## Testing Strategy

Es un problema de entorno sin lógica con entradas variables, por lo que no se usan pruebas basadas en propiedades.

### Fix Checking

Tras recrear el entorno: `import flask` funciona; `GET /` con el cliente de pruebas devuelve 302 hacia `/donantes` y 200 al seguir la redirección; `run.py` inicia y `http://127.0.0.1:5000` responde (2.1, 2.2). El Readme contiene los pasos de recreación (2.4).

### Preservation Checking

`.\.venv\Scripts\python -m pytest -q` pasa (2.3, 3.4). `git status` no muestra `.venv` ni cambios en `instance/` (3.2, 3.3). `run.py` conserva `host="127.0.0.1"` y `debug=False` (3.1).

## Correctness Properties

No se usan pruebas basadas en propiedades: el comportamiento depende del entorno local y no de entradas generables. Se verifica con pruebas de ejemplo y de humo.

### Property 1: Fix Checking

Para todo entorno donde `isBugCondition` es verdadero, tras recrear `.venv` el arranque con `run.py` inicia el servidor y `GET /` redirige a `/donantes`.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 2: Preservation Checking

Para todo entorno donde `isBugCondition` es falso, y para el código y los datos de la aplicación, el comportamiento es idéntico al anterior a la corrección.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**
