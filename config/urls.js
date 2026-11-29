// Orígenes externos que lee el build. Se pueden sobrescribir con variables de entorno.
export const CURSOS_URL = process.env.AETEL_CURSOS_URL || "https://erp-app.aetel.org/custom/externalaccess/public/cursos_json.php";
export const ICS_URL = process.env.AETEL_ICS_URL || "https://calendar.google.com/calendar/ical/c_7f1977e13f5ed4f84210c8d6ca4c8d35d7221b022cb02c20f70935043bac9414%40group.calendar.google.com/public/basic.ics";
