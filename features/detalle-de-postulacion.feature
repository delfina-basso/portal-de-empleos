# language: es
Característica: Detalle de postulación
  Como empresario
  Quiero ver el detalle de una postulación
  Para poder evaluar al candidato

  Escenario: Veo el detalle de una postulación
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Y existe la postulación de "Ana" "Gómez" a la oferta "Desarrollador Backend Python" con mail "ana.gomez@gmail.com", CV "https://www.linkedin.com/in/anagomez" y fecha "2026-11-01"
    Cuando veo el detalle de la postulación de "ana.gomez@gmail.com" a la oferta "Desarrollador Backend Python"
    Entonces el detalle muestra la oferta "Desarrollador Backend Python", fecha "2026-11-01", nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com" y CV "https://www.linkedin.com/in/anagomez"

  Escenario: La postulación no existe
    Dado que inició sesión un empleador registrado
    Cuando accedo al detalle de una postulación inexistente
    Entonces veo "Postulación no encontrada" en el detalle de la postulación

  Escenario: El CV se abre en una pestaña nueva
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Y existe la postulación de "Ana" "Gómez" a la oferta "Desarrollador Backend Python" con mail "ana.gomez@gmail.com", CV "https://www.linkedin.com/in/anagomez" y fecha "2026-11-01"
    Cuando veo el detalle de la postulación de "ana.gomez@gmail.com" a la oferta "Desarrollador Backend Python"
    Entonces el CV "https://www.linkedin.com/in/anagomez" se abre en una pestaña nueva al hacer clic