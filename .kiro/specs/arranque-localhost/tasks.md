# Implementation Plan

## Overview

Corregir el arranque en localhost recreando el entorno virtual `.venv`, que apunta a un intérprete de otro equipo. Las tareas siguen un orden lineal: exploración, preservación, corrección y verificación.

## Tasks

- [ ] 1. Escribir la prueba de exploración de la condición del bug
  - Ejecutar `.\.venv\Scripts\python -c "import flask"` y comprobar que falla con "No Python at ..." en el código sin corregir
  - Confirmar que `pyvenv.cfg` apunta a una ruta inexistente
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 2. Escribir las comprobaciones de preservación (antes de corregir)
  - Registrar con un intérprete del sistema (`py -3.12`) que `run.py` usa `host="127.0.0.1"` y `debug=False`
  - Registrar que `.venv` está ignorado por git y anotar el estado actual de `instance/`
  - _Requirements: 3.1, 3.2, 3.3_

- [ ] 3. Implementar la corrección
  - [ ] 3.1 Recrear el entorno virtual
    - Eliminar la carpeta `.venv` (no versionada) y crearla con `py -3.12 -m venv .venv`
    - Instalar dependencias con `.\.venv\Scripts\python -m pip install -r requirements.txt`
    - _Requirements: 2.1, 2.3_
  - [ ] 3.2 Documentar la recreación en el Readme
    - Añadir en la sección Instalación un aviso para el error "No Python at ..." con los pasos de recreación
    - _Requirements: 2.4_

- [ ] 4. Verificar la corrección
  - [ ] 4.1 Comprobar que la prueba de exploración ahora pasa
    - `import flask` funciona y `GET /` con el cliente de pruebas devuelve 302 hacia `/donantes` y 200 al seguirlo
    - _Requirements: 2.1, 2.2_
  - [ ] 4.2 Comprobar la preservación
    - `git status` no muestra `.venv` ni cambios en `instance/`; `run.py` sin modificar
    - _Requirements: 3.1, 3.2, 3.3_

- [ ] 5. Checkpoint: ejecutar regresión e integración
  - Ejecutar `.\.venv\Scripts\python -m pytest -q` y confirmar que pasa
  - Iniciar `run.py` y comprobar que `http://127.0.0.1:5000` responde
  - _Requirements: 2.2, 2.3, 3.4_

## Notes

- `.venv` no se versiona, así que la recreación no genera cambios en git.
- Si `py -3.12` falla, usar 3.11 o 3.14 (`py -0p`).
