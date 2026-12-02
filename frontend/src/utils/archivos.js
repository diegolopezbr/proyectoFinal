export const imprimirPdf = (pdf) => {
  const url = URL.createObjectURL(pdf);
  const iframe = document.createElement('iframe');
  Object.assign(iframe.style, { position: 'fixed', width: '0', height: '0', border: '0', right: '0', bottom: '0' });
  iframe.src = url;
  iframe.onload = () => {
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }, 150);
    setTimeout(() => {
      iframe.remove();
      URL.revokeObjectURL(url);
    }, 60000);
  };
  document.body.appendChild(iframe);
};

export const descargarArchivo = (archivo, nombre) => {
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const urlVistaPdf = (pdf) => `${URL.createObjectURL(pdf)}#toolbar=0&navpanes=0&view=Fit`;
