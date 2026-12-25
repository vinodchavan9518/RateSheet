(function(){
  var btn=document.createElement('button'), ready=null;
  btn.className='btn'; btn.style.background='#25d366';
  var label='Share picture';
  btn.textContent=label;
  // buttons sit below the bill, outside it
  var copyBtn=document.createElement('button');
  copyBtn.className='btn'; copyBtn.textContent='Copy bill';
  var row=document.createElement('div');
  row.className='bar'; row.style.cssText='justify-content:center;margin:14px 0';
  row.appendChild(copyBtn); row.appendChild(btn);
  document.getElementById('invoice').after(row);
  // any change in the page means the picture must be made again
  document.addEventListener('input',function(){ready=null;btn.textContent=label;});

  function makeCanvas(){
    var src=document.getElementById('invoice');
    var box=document.createElement('div');
    box.style.cssText='position:absolute;left:-10000px;top:0;width:1000px';
    var copy=src.cloneNode(true);
    copy.style.margin='0';
    var a=src.querySelectorAll('input,select'), b=copy.querySelectorAll('input,select');
    [].forEach.call(a,function(el,i){
      var s=document.createElement('span'), val=el.value;
      if(el.type==='date'&&val) val=val.split('-').reverse().join('-');
      s.textContent=val;
      s.style.fontWeight=getComputedStyle(el).fontWeight;
      b[i].replaceWith(s);
    });
    box.appendChild(copy); document.body.appendChild(box);
    return html2canvas(copy,{scale:2,backgroundColor:'#fff',windowWidth:1100,
      ignoreElements:function(el){return location.protocol==='file:'&&el.tagName==='IMG';}
    }).finally(function(){box.remove();});
  }

  function makePicture(){
    return makeCanvas().then(function(c){
      return new Promise(function(ok,no){c.toBlob(function(x){x?ok(x):no();},'image/png');});
    }).then(function(blob){
      var name=(document.getElementById('cname').value.trim()||'Customer').replace(/[^\w\- ]/g,'');
      return new File([blob],'Proforma '+name+'.png',{type:'image/png'});
    });
  }

  function download(file){
    var l=document.createElement('a');
    l.href=URL.createObjectURL(file); l.download=file.name; l.click();
    alert('Bill picture downloaded. Open WhatsApp, choose the person and attach it.');
  }

  function send(file){
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file]}).then(function(){btn.textContent=label;})
      .catch(function(e){
        if(e.name==='NotAllowedError') btn.textContent='Bill ready, tap again to send';
        else if(e.name!=='AbortError') download(file);
      });
    } else download(file);
  }

  // copies the bill as a picture, to paste in a WhatsApp chat
  copyBtn.onclick=function(){
    function failed(){copyBtn.textContent='Copy bill';alert('This browser could not copy the bill. Use the share button.');}
    if(!window.ClipboardItem||!navigator.clipboard){failed();return;}
    copyBtn.textContent='Copying...';
    var png=makeCanvas().then(function(c){
      return new Promise(function(ok,no){c.toBlob(function(x){x?ok(x):no();},'image/png');});
    });
    navigator.clipboard.write([new ClipboardItem({'image/png':png})]).then(function(){
      copyBtn.textContent='Copied. Paste in WhatsApp';
      setTimeout(function(){copyBtn.textContent='Copy bill';},3000);
    }).catch(failed);
  };

  // ---- PDF format ----
  var lib=document.createElement('script');
  lib.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  document.head.appendChild(lib);
  var pdfBtn=document.createElement('button'), pdfFile=null;
  pdfBtn.className='btn'; pdfBtn.style.background='#c0392b'; pdfBtn.textContent='Share PDF';
  row.appendChild(pdfBtn);
  document.addEventListener('input',function(){pdfFile=null;pdfBtn.textContent='Share PDF';});

  function savePDF(f){
    var l=document.createElement('a');
    l.href=URL.createObjectURL(f); l.download=f.name; l.click();
    alert('PDF downloaded. In the WhatsApp chat, tap attach, choose Document and pick this PDF.');
  }
  function sharePDF(f){
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      navigator.share({files:[f]}).then(function(){pdfBtn.textContent='Share PDF';})
      .catch(function(e){
        if(e.name==='NotAllowedError') pdfBtn.textContent='PDF ready, tap again';
        else if(e.name!=='AbortError') savePDF(f);
      });
    } else savePDF(f);
  }
  pdfBtn.onclick=function(){
    if(pdfFile){sharePDF(pdfFile);return;}
    pdfBtn.textContent='Making PDF...';
    makeCanvas().then(function(c){
      var doc=new jspdf.jsPDF('p','mm','a4');
      var r=Math.min(200/c.width,287/c.height), w=c.width*r, h=c.height*r;
      doc.addImage(c.toDataURL('image/jpeg',0.95),'JPEG',(210-w)/2,5,w,h);
      var name=(document.getElementById('cname').value.trim()||'Customer').replace(/[^\w\- ]/g,'');
      pdfFile=new File([doc.output('blob')],'Proforma '+name+'.pdf',{type:'application/pdf'});
      pdfBtn.textContent='Share PDF'; sharePDF(pdfFile);
    }).catch(function(){pdfBtn.textContent='Share PDF';alert('Could not make the PDF. Check your internet and try again.');});
  };

  btn.onclick=function(){
    if(ready){send(ready);return;}
    btn.textContent='Preparing bill...';
    makePicture().then(function(f){ready=f;btn.textContent=label;send(f);})
    .catch(function(){btn.textContent=label;alert('Could not prepare the bill. Check your internet and try again.');});
  };
})();
(function(){
  var row=document.getElementById('invoice').nextElementSibling;
  var num=document.createElement('input'), go=document.createElement('button');
  num.type='tel'; num.placeholder='Customer WhatsApp number';
  num.style.cssText='font:inherit;padding:7px;width:220px';
  num.addEventListener('input',function(e){e.stopPropagation();});
  go.className='btn'; go.style.background='#128c7e'; go.textContent="Open customer's chat";
  go.onclick=function(){
    var n=num.value.replace(/\D/g,'').replace(/^0+/,'');
    if(n.length===10) n='91'+n;
    if(n.length<11){alert('9518989204');return;}
    row.firstElementChild.click(); // Copy bill
    setTimeout(function(){window.open('https://wa.me/'+n,'_blank');},1500);
  };
  row.appendChild(num); row.appendChild(go);
})();