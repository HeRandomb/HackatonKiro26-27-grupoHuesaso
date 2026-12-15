# Skill: exportar-modelo-182
1. Consultar el diseño de registro vigente de la AEAT (sede.agenciatributaria.gob.es, "Modelo 182, diseños de registro") y anotar el ejercicio y la URL en el código.
2. Si no se puede verificar: exportar un CSV de apoyo (NIF, nombre, importe, ejercicio, recurrencia) y marcar la exportación oficial como "pendiente de verificar" en la interfaz.
3. No inventar posiciones ni longitudes de campo. Importes en céntimos o Decimal, nunca float.
4. Probar con datos sintéticos (`scripts/seed.py`).