# language: es
Característica: Página de inicio
  Para saber cómo empezar a usar el sistema
  Como visitante
  Quiero que la página de inicio me indique cómo acceder a las ofertas

  Escenario: Un usuario anónimo es invitado a iniciar sesión
    Cuando visita la página de inicio
    Entonces se le ofrece iniciar sesión

  Escenario: Un empleador con sesión iniciada es invitado a publicar una oferta
    Dado que inició sesión un empleador registrado
    Cuando visita la página de inicio
    Entonces se le ofrece publicar una oferta
