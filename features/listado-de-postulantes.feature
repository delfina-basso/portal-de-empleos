# language: es
Característica: Listado de postulantes
  Para poder elegir candidatos
  Como oferente
  Quiero ver los postulantes a mis ofertas

  Escenario: La oferta no tiene postulantes
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Cuando veo los postulantes de la oferta "Desarrollador Backend Python"
    Entonces la lista de postulantes se muestra vacía

  Escenario: Una oferta tiene un postulante
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Y "Ana" "Gómez" se postuló a la oferta "Desarrollador Backend Python" el "2026-11-01"
    Cuando veo los postulantes de la oferta "Desarrollador Backend Python"
    Entonces la lista muestra el postulante con fecha "2026-11-01", nombre "Ana" y apellido "Gómez"

  Escenario: Postulantes ordenados del más reciente al más antiguo
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Diseñador UX/UI", descripción "Buscamos diseñador UX/UI con portfolio" y ubicación "Rosario, Santa Fe"
    Y "Ana" "Gómez" se postuló a la oferta "Diseñador UX/UI" el "2026-11-01"
    Y "Juan" "Pérez" se postuló a la oferta "Diseñador UX/UI" el "2026-11-03"
    Cuando veo los postulantes de la oferta "Diseñador UX/UI"
    Entonces el listado muestra primero al postulante con fecha "2026-11-03", nombre "Juan" y apellido "Pérez"
    Y segundo al postulante con fecha "2026-11-01", nombre "Ana" y apellido "Gómez"

  Escenario: Sin sesión no se pueden ver los postulantes
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y no soy un usuario registrado
    Cuando entro a la página de postulantes de la oferta "Desarrollador Backend Python"
    Entonces se le pide que inicie sesión

  Escenario: Se muestran los datos de la oferta
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Diseñador UX/UI", descripción "Buscamos diseñador UX/UI con portfolio" y ubicación "Rosario, Santa Fe"
    Cuando veo los postulantes de la oferta "Diseñador UX/UI"
    Entonces veo el título "Diseñador UX/UI"
    Y veo la descripción "Buscamos diseñador UX/UI con portfolio"
    Y veo la ubicación "Rosario, Santa Fe"
    Y puedo volver a Mis ofertas

  Escenario: Otro empleador no puede ver los postulantes de mi oferta
    Dado que inició sesión un empleador registrado
    Y que existe la oferta con título "Diseñador UX/UI" y ubicación "Rosario, Santa Fe"
    Cuando entro a la página de postulantes de la oferta "Diseñador UX/UI"
    Entonces se muestra el mensaje "Oferta no encontrada"
