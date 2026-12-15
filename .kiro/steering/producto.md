# Producto

**Objetivo:** que una entidad sin ánimo de lucro gestione donantes y donaciones en dinero y emita certificados de donativo conforme a la Ley 49/2002 (art. 24).

**Usuarios:** personal administrativo de una ONG, sin perfil técnico. Un único usuario por instalación, en local.

**Alcance:** una sola entidad por instalación. Fase 1 núcleo (entidad, donantes, donaciones, certificado individual). Fase 2 mejoras (certificado anual, PDF, periódicas, histórico). Fase 3 desafío (simulador IRPF, modelo 182).

**Fuera de alcance:** multientidad, contabilidad, pasarelas de pago, donaciones en especie.

**Principios:** simplicidad, sin sobreingeniería, código limpio y modular, seguro por defecto.

**Stack:** Python + Flask, Jinja2, SQLite (módulo `sqlite3`, sin ORM), CSS propio, WeasyPrint para PDF (Fase 2).
