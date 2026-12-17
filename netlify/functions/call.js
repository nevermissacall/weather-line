exports.handler = async () => ({
  statusCode: 200,
  headers: { "content-type": "text/xml" },
  body: '<?xml version="1.0" encoding="UTF-8"?><Response><Say>Hello Nachman. The phone line works.</Say></Response>'
});
