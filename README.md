# Prueba de lectura de facturas

Página para probar si un celular puede leer la foto de una factura. Todo queda en el celular: la página no envía ni guarda las fotos.

Usa los modelos [PP-OCRv6](https://github.com/PaddlePaddle/PaddleOCR) en la versión de [RapidOCR](https://github.com/RapidAI/RapidOCR) (licencia Apache 2.0, en `modelos-LICENSE.txt`) y [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) (licencia MIT, en `onnxruntime-LICENSE.txt`).

| Archivo | Qué hace |
| :--- | :--- |
| `index.html` | Pantalla: sacar la foto, revisar y compartir los resultados |
| `trabajador.js` | Carga los modelos y lee la foto, aparte de la pantalla |
| `motor.js` | Encuentra los textos y los lee |
| `renglones.js` | Arma los productos y controla las cuentas |
| `detectar.onnx`, `leer.onnx`, `letras.json` | Modelos: `PP-OCRv6_det_small`, `PP-OCRv6_rec_small` y sus letras |
