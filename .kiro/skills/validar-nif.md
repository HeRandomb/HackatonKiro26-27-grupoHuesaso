# Skill: validar-nif
Valida DNI, NIE y CIF con `app/validadores.py::tipo_nif(valor)` (devuelve `"DNI"`, `"NIE"`, `"CIF"` o `None`).
- Normaliza: mayúsculas, sin espacios, puntos ni guiones.
- DNI: 8 dígitos + letra `TRWAGMYFPDXBNJZSQVHLCKE[n % 23]`.
- NIE: X/Y/Z → 0/1/2 y se aplica la regla del DNI.
- CIF: letra de entidad + 7 dígitos + control. Suma de posiciones pares + impares duplicadas (sumando dígitos); control = (10 − suma % 10) % 10. Letra `JABCDEFGHI[c]`. Obligatoria letra para P,Q,R,S,N,W; obligatorio dígito para A,B,E,H; resto admite ambos.
- Física → DNI/NIE. Jurídica → CIF.
- Tests en `tests/test_validadores.py`. Para datos de demo, generar NIF con la función `scripts/seed.py::nif_sintetico`, nunca reales.