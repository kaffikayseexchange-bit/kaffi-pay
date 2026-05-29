import re

f = open('index.html', 'r', encoding='utf-8')
c = f.read()
f.close()

# 1. Add pasteField + updateUSSD + copyPromo functions before submitDepot
inject = '''
function pasteField(id){
  var input=document.getElementById(id);
  if(!input)return;
  if(navigator.clipboard&&navigator.clipboard.readText){
    navigator.clipboard.readText().then(function(t){input.value=t.trim();input.dispatchEvent(new Event('input'));showToast('📋 Collé!','success');}).catch(function(){input.focus();showToast('📋 Appuyez longuement pour coller','info');});
  } else {input.focus();showToast('📋 Appuyez longuement sur le champ pour coller','info');}
}
function updateUSSD(){
  var m=document.getElementById('depot-montant')?document.getElementById('depot-montant').value:'0';
  var a=parseInt(m)||0;
  var l=document.getElementById('ussd-link');
  var d=document.getElementById('ussd-amount-display');
  if(l){if(a>0){l.onclick=function(e){e.preventDefault();window.location.href='tel:'+encodeURIComponent('*200*77043065*'+a+'#');};if(d)d.textContent=a.toLocaleString()+' DJF';l.style.opacity='1';l.style.pointerEvents='auto';}else{l.onclick=null;if(d)d.textContent='';l.style.opacity='0.45';l.style.pointerEvents='none';}}
}
function copyPromo(btn){
  var done=function(){btn.textContent='✅ Copié!';btn.style.color='var(--success)';setTimeout(function(){btn.textContent='📋 Copier';btn.style.color='var(--gold)';},2200);showToast('✅ Code kaffi10 copié!','success');};
  navigator.clipboard.writeText('kaffi10').then(done).catch(function(){var el=document.createElement('input');el.value='kaffi10';document.body.appendChild(el);el.select();document.execCommand('copy');document.body.removeChild(el);done();});
}
'''

if 'pasteField' not in c:
    c = c.replace('function submitDepot(){', inject + 'function submitDepot(){')
    print('OK functions injected')

# 2. Add paste buttons to depot-id
if 'pasteField' in c and 'depot-id' in c:
    c = c.replace(
        '<input type="tel" id="depot-id" placeholder="Ex: 1234567890" inputmode="numeric" maxlength="10">',
        '<div style="display:flex;gap:8px;align-items:center;"><input type="tel" id="depot-id" placeholder="Ex: 1234567890" inputmode="numeric" maxlength="10" style="flex:1;"><button onclick="pasteField(\'depot-id\')" style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);color:var(--gold);border-radius:8px;padding:10px 12px;font-size:0.78rem;font-weight:600;cursor:pointer;">📋 Coller</button></div>'
    )
    print('OK depot-id paste')

# 3. Add paste to depot-hash
if 'depot-hash' in c:
    c = c.replace(
        '<input type="tel" id="depot-hash" placeholder="Ex: 73471675" inputmode="numeric" maxlength="10">',
        '<div style="display:flex;gap:8px;align-items:center;"><input type="tel" id="depot-hash" placeholder="Ex: 73471675" inputmode="numeric" maxlength="10" style="flex:1;"><button onclick="pasteField(\'depot-hash\')" style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);color:var(--gold);border-radius:8px;padding:10px 12px;font-size:0.78rem;font-weight:600;cursor:pointer;">📋 Coller</button></div>'
    )
    print('OK depot-hash paste')

# 4. Add paste to retrait-code
if 'retrait-code' in c:
    c = c.replace(
        '<input type="text" id="retrait-code" placeholder="Ex: jK7o" maxlength="4">',
        '<div style="display:flex;gap:8px;align-items:center;"><input type="text" id="retrait-code" placeholder="Ex: jK7o" maxlength="4" style="flex:1;"><button onclick="pasteField(\'retrait-code\')" style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);color:var(--gold);border-radius:8px;padding:10px 12px;font-size:0.78rem;font-weight:600;cursor:pointer;">📋 Coller</button></div>'
    )
    print('OK retrait-code paste')

# 5. Add paste to retrait-tel
if 'retrait-tel' in c:
    c = c.replace(

