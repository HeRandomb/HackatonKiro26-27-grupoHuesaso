# Bugfix Design: Arranque portátil en localhost

## Overview

`localhost` y `127.0.0.1` son direcciones locales y no incorporan el nombre del usuario. La dependencia del usuario está en `.venv\pyvenv.cfg`, donde Python guarda rutas absolutas del equipo que creó el entorno. Un entorno virtual no es trasladable entre perfiles o equipos.

La corrección añadirá `iniciar.cmd` como punto de entrada estable y `iniciar.py` como bootstrap. Ambos resolverán la raíz desde su propia ubicación. `iniciar.py` validará `.venv`, lo recreará solo si está roto, instalará dependencias solo si faltan y ejecutará `run.py`. Ningún fichero contendrá una ruta `C:\Users\<nombre>` fija.

## Glossary

- **Lanzador portátil**: `iniciar.cmd`, invocable desde cualquier directorio y perfil de Windows.
- **Bootstrap**: `iniciar.py`, programa que valida o prepara el entorno y arranca Flask.
- **Raíz del proyecto**: directorio que contiene `iniciar.py`, obtenido con `Path(__file__).resolve().parent`.
- **Entorno utilizable**: `.venv` cuyo `Scripts\python.exe` existe y puede ejecutar una orden de comprobación.
- **Bug_Condition (C)**: falta el lanzador portátil o `.venv` referencia un intérprete inexistente de otro usuario.

## Bug Details

### Bug Condition

```
FUNCTION isBugCondition(projectRoot)
  venvPython := projectRoot / ".venv" / "Scripts" / "python.exe"
  RETURN portableLauncherMissing(projectRoot)
      OR NOT executableRuns(venvPython)
      OR startupContainsHardCodedWindowsUserPath(projectRoot)
END FUNCTION
```

### Examples

- Defecto: `.venv` apunta a `C:\Users\JMartinezF\...\Python312\python.exe`; bajo `C:\Users\Usuario` el servidor no inicia.
- Ruta con espacios: `C:\Users\Ana López\Documents\Donaciones`; el lanzador debe funcionar porque usa argumentos de `subprocess` y rutas derivadas del script.
- Entorno válido: si `.venv\Scripts\python.exe` ejecuta `import flask`, se reutiliza sin borrarlo.

## Expected Behavior

Para cualquier nombre de usuario y cualquier ubicación válida del proyecto en Windows, `.\iniciar.cmd` debe localizar `iniciar.py`, seleccionar un Python 3 del equipo actual, preparar `.venv` cuando sea necesario y ejecutar `run.py` en la raíz del proyecto. Al quedar Flask escuchando, la URL seguirá siendo `http://127.0.0.1:5000` para todos los usuarios.

## Hypothesized Root Cause

1. `.venv` se creó en otro perfil y conserva rutas absolutas en `pyvenv.cfg`. Esto está confirmado por la referencia a `C:\Users\JMartinezF` y el error "No Python at ...".
2. El plan anterior exigía una reparación manual, pero no añadía un punto de arranque que detectara el mismo problema al copiar el proyecto a otro perfil.
3. `run.py` no depende de un nombre de usuario y mantiene el enlace local correcto; modificar su host no repararía el intérprete roto.

## Fix Implementation

### Components and Interfaces

#### `iniciar.cmd`

- Obtiene su directorio mediante `%~dp0`, por lo que no depende del directorio actual.
- Ejecuta `py -3 "%~dp0iniciar.py"`; si el launcher `py` no existe, intenta `python "%~dp0iniciar.py"`.
- Propaga el código de salida y muestra un error claro si no encuentra Python 3.

#### `iniciar.py`

```python
PROJECT_ROOT = Path(__file__).resolve().parent
VENV_PYTHON = PROJECT_ROOT / ".venv" / "Scripts" / "python.exe"

def is_venv_usable(executable: Path) -> bool: ...
def ensure_venv(root: Path, base_python: Path) -> Path: ...
def ensure_dependencies(venv_python: Path, requirements: Path) -> None: ...
def run_app(venv_python: Path, root: Path) -> int: ...
```

- Usa `subprocess.run` con listas de argumentos y `shell=False`, lo que admite espacios y evita interpolación de comandos.
- Si el entorno es inválido, elimina exclusivamente `PROJECT_ROOT / ".venv"` y lo crea con `sys.executable -m venv`.
- Comprueba Flask con `-c "import flask"`; instala `requirements.txt` solo cuando esa comprobación falla.
- Ejecuta `run.py` con `cwd=PROJECT_ROOT` y devuelve el mismo código de salida.
- Toda acción ejecutable queda bajo `if __name__ == "__main__"` para permitir pruebas unitarias sin arrancar el servidor.

#### `Readme.md`

- Recomienda `.\iniciar.cmd` para el uso normal.
- Mantiene los comandos manuales como diagnóstico avanzado.
- Aclara que `127.0.0.1` es igual para todos los usuarios y que `.venv` se crea localmente por equipo/perfil.

### Data Models

No cambian la base de datos ni el esquema. La reparación solo puede reemplazar `.venv`; no toca `instance/`, `.env` ni datos de usuario.

### Error Handling

- Falta Python 3: el lanzador termina con código distinto de cero e indica que hay que instalar Python 3 o habilitar `py`/`python`.
- Falla `venv` o `pip`: el bootstrap muestra la etapa fallida, propaga el código de salida y no ejecuta `run.py`.
- Puerto 5000 ocupado: `run.py` conserva el error de Flask; el bootstrap lo propaga sin indicar que el servidor está listo.
- El borrado se limita a la ruta exacta `.venv` bajo la raíz resuelta y nunca usa una ruta recibida desde la línea de comandos.

## Testing Strategy

No se usarán pruebas basadas en propiedades; la corrección se verifica con pruebas unitarias parametrizadas, pruebas de ejemplo y una prueba de humo en Windows.

### Fix Checking

- Añadir `tests/test_inicio_portable.py` y parametrizar raíces simuladas con distintos nombres de usuario y espacios.
- Simular `subprocess.run` para comprobar detección de entorno válido/inválido, creación con `sys.executable`, instalación condicional y propagación de errores.
- Verificar que las órdenes usan listas de argumentos, rutas derivadas de la raíz y ningún literal `C:\Users\`.
- Ejecutar `.\iniciar.cmd` con el `.venv` actualmente roto y comprobar que crea un entorno válido y sirve `GET /`.

### Preservation Checking

- Probar que un entorno utilizable se conserva y no ejecuta `pip`.
- Registrar hashes o estado de `instance/` antes y después de reparar `.venv`.
- Ejecutar la batería completa y comprobar que `run.py` conserva `host="127.0.0.1"` y `debug=False`.

## Correctness Properties

### Property 1: Independencia del perfil de Windows

Para toda raíz del proyecto válida, incluida una ruta con espacios, el bootstrap deriva `.venv`, `requirements.txt` y `run.py` de esa raíz y nunca de un nombre de usuario fijo.

**Validates: Requirements 2.1, 2.4**

### Property 2: Reparación limitada del entorno

Para todo `.venv` inexistente o inutilizable, el bootstrap reemplaza solo ese directorio, crea un entorno con el intérprete actual y no modifica `instance/`.

**Validates: Requirements 2.2, 3.2, 3.3**

### Property 3: Reutilización idempotente

Para todo `.venv` utilizable que ya contiene Flask, ejecutar la preparación repetidamente conserva el entorno y no instala dependencias de nuevo.

**Validates: Requirements 2.3, 3.5**

### Property 4: Fallo seguro

Para todo fallo al localizar Python, crear el entorno o instalar dependencias, el proceso termina con código distinto de cero y no inicia `run.py`.

**Validates: Requirements 2.5**
