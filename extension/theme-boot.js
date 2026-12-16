// Cache visual para aplicar a preferência antes da primeira pintura.
try{const id=localStorage.getItem('qd-theme-v1');document.documentElement.dataset.theme=['aurora','ametista','oceano','jade','cobre','rosa'].includes(id)?id:'aurora';}catch{document.documentElement.dataset.theme='aurora';}
