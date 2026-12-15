# Bugfix Requirements Document

## Introduction

La dirección `http://127.0.0.1:5000` no depende del nombre de usuario de Windows. El fallo ocurre antes de abrir el puerto: el entorno `.venv` fue creado bajo `C:\Users\JMartinezF` y su lanzador conserva esa ruta absoluta, que no existe bajo otros perfiles como `C:\Users\Usuario`. La solución debe proporcionar un arranque portátil que calcule las rutas desde la ubicación del proyecto, use el Python instalado para el usuario actual y repare automáticamente un `.venv` trasladado o inválido.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN el proyecto se ejecuta bajo un usuario de Windows distinto del que creó `.venv` THEN the system intenta usar una ruta absoluta de `C:\Users\<usuario-anterior>` y no inicia Flask.

1.2 WHEN el usuario ejecuta `.\.venv\Scripts\python run.py` con un entorno trasladado o inválido THEN the system falla con "No Python at ..." en lugar de recuperar el entorno.

1.3 WHEN el usuario abre `http://127.0.0.1:5000` o `http://localhost:5000` después del fallo de arranque THEN the system muestra una conexión rechazada porque ningún proceso escucha en el puerto 5000.

1.4 WHEN el proyecto está ubicado en una ruta con espacios o bajo otro perfil de Windows THEN the system carece de un comando de arranque que resuelva la raíz del proyecto sin depender del directorio actual o del nombre de usuario.

### Expected Behavior (Correct)

2.1 WHEN cualquier usuario de Windows ejecuta `.\iniciar.cmd` THEN the system SHALL calcular la raíz del proyecto desde la ubicación del propio lanzador sin contener rutas `C:\Users\<nombre>` codificadas.

2.2 WHEN `.venv` no existe o su intérprete no puede ejecutarse THEN the system SHALL recrear únicamente `.venv` mediante un intérprete Python 3 instalado para el usuario actual.

2.3 WHEN Flask no está disponible en el entorno local recién creado o existente THEN the system SHALL instalar las dependencias declaradas en `requirements.txt` antes de iniciar la aplicación.

2.4 WHEN la preparación del entorno termina correctamente THEN the system SHALL iniciar Flask en `127.0.0.1:5000` desde la raíz real del proyecto aunque su ruta contenga espacios.

2.5 WHEN no existe un intérprete Python 3 utilizable o falla la instalación THEN the system SHALL terminar con un mensaje que indique el paso que falló y no SHALL afirmar que localhost está disponible.

2.6 WHEN el usuario consulta las instrucciones de uso THEN the Readme SHALL presentar `.\iniciar.cmd` como el comando portátil recomendado y explicar que localhost no depende del nombre de usuario.

### Unchanged Behavior (Regression Prevention)

3.1 WHEN el servidor se inicia THEN the system SHALL CONTINUE TO escuchar solo en `127.0.0.1` con `debug=False`.

3.2 WHEN el lanzador repara `.venv` THEN the system SHALL CONTINUE TO conservar la base de datos y la clave secreta de `instance/`.

3.3 WHEN se versiona el proyecto THEN the system SHALL CONTINUE TO excluir `.venv` e `instance/` del control de versiones.

3.4 WHEN se ejecutan las pruebas con el entorno reparado THEN the system SHALL CONTINUE TO pasar la batería existente.

3.5 WHEN `.venv` ya es utilizable y contiene Flask THEN the system SHALL CONTINUE TO reutilizarlo sin eliminarlo ni reinstalar dependencias innecesariamente.
