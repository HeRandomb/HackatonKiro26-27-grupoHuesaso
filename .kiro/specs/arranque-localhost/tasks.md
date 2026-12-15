# Implementation Plan

## Overview

Sustituir la reparación manual por un arranque portátil que no contenga nombres de usuario. La secuencia cubre primero la reproducción del fallo, después la preservación del comportamiento válido, la implementación del bootstrap y finalmente la regresión completa.

## Tasks

- [ ] 1. Escribir una prueba de exploración que falle con el arranque actual
  - Crear `tests/test_inicio_portable.py` con raíces temporales que representen perfiles diferentes y rutas con espacios
  - Comprobar que el código actual carece de un lanzador capaz de detectar y reemplazar un `.venv` cuyo intérprete no se puede ejecutar
  - Comprobar que el arranque no debe contener el literal `C:\Users\` ni depender del directorio actual
  - _Requirements: 1.1, 1.2, 1.4_

- [ ] 2. Añadir pruebas de preservación sobre el código sin corregir
  - Probar que `run.py` mantiene `127.0.0.1:5000` y `debug=False`
  - Probar que `.gitignore` excluye `.venv/` e `instance/`, y registrar el estado de `instance/`
  - Preparar una prueba que exija reutilizar un entorno ejecutable con Flask sin borrarlo ni invocar `pip`
  - _Requirements: 3.1, 3.2, 3.3, 3.5_

- [ ] 3. Implementar el arranque portátil
  - [ ] 3.1 Crear `iniciar.py` como bootstrap comprobable
    - Resolver la raíz con `Path(__file__).resolve().parent` y construir todas las rutas con `pathlib`
    - Implementar detección del intérprete de `.venv`, recreación limitada a `.venv`, instalación condicional de `requirements.txt` y ejecución de `run.py`
    - Usar `subprocess.run` con listas de argumentos, `shell=False`, códigos de salida propagados y mensajes por etapa
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 3.2, 3.5_
  - [ ] 3.2 Crear `iniciar.cmd` como entrada independiente del usuario
    - Resolver `iniciar.py` con `%~dp0`, intentar `py -3` y usar `python` como alternativa
    - Propagar el código de salida sin incorporar rutas absolutas ni nombres de usuario
    - _Requirements: 2.1, 2.5_
  - [ ] 3.3 Actualizar las instrucciones de instalación y uso
    - Recomendar `.\iniciar.cmd`, explicar la reparación automática y aclarar que `127.0.0.1` no cambia entre usuarios
    - Conservar los comandos manuales como diagnóstico y documentar el error cuando Python 3 no está instalado
    - _Requirements: 2.5, 2.6_

- [ ] 4. Completar las pruebas del bootstrap y la regresión
  - [ ] 4.1 Verificar las rutas y ramas de preparación
    - Parametrizar perfiles y rutas con espacios; simular procesos para comprobar recreación, instalación condicional, reutilización y fallo seguro
    - Comprobar que el reemplazo afecta solo a `.venv` y que ningún comando usa `shell=True` o una ruta fija `C:\Users\...`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.2, 3.5_
  - [ ] 4.2 Ejecutar la comprobación de integración en Windows
    - Ejecutar `.\iniciar.cmd` con el entorno trasladado, esperar a que abra `127.0.0.1:5000` y comprobar `GET /` y su redirección a donantes
    - Detener el servidor, ejecutar `.\.venv\Scripts\python -m pytest -q` y confirmar que toda la batería pasa
    - Verificar que `instance/` permanece intacto y que `.venv` continúa ignorado por git
    - _Requirements: 2.4, 3.1, 3.2, 3.3, 3.4_

- [ ] 5. Checkpoint: validar el arranque desde otro perfil o ruta
  - Copiar únicamente los ficheros versionados a una ruta de prueba con otro nombre de usuario o espacios y ejecutar `.\iniciar.cmd`
  - Confirmar que no aparece ninguna referencia al usuario que creó el entorno original y que la URL responde
  - _Requirements: 2.1, 2.4, 2.6_

## Notes

- La URL local es común a todos los perfiles; la parte adaptable es la resolución del intérprete y de la raíz del proyecto.
- `.venv` no debe copiarse ni versionarse entre equipos, pero el nuevo lanzador reparará el caso si existe uno trasladado.
- No se cambia el enlace de Flask a `0.0.0.0`, porque eso expondría la aplicación a otros equipos de la red.
