'use strict';
const form=document.querySelector('#lead');
const service=document.querySelector('#service');
const repairBudget='Repair budget review';
const pricing=document.querySelector('#budget-pricing');
const budgetNote=document.querySelector('#budget-form-note');
const prepare=document.querySelector('#prepare-request');
const normalPlaceholder=form.elements.project_details.placeholder;
function updateBudgetForm(){
  const on=service.value===repairBudget;
  budgetNote.hidden=!on;
  prepare.textContent=on?'Send my pricing request':'Send my request';
  form.elements.project_details.placeholder=on?'For example: roof replacement and electrical panel. I have an inspection report.':normalPlaceholder;
}
if(pricing)pricing.addEventListener('click',()=>{service.value=repairBudget;updateBudgetForm();});
service.addEventListener('change',updateBudgetForm);
const assetsMatch=[...document.querySelectorAll('#services article')];
for(const card of assetsMatch){
  const title=card.querySelector('h3').textContent.trim();
  const link=card.querySelector('a');
  link.addEventListener('click',()=>{service.value=title;updateBudgetForm();});
}
const escrow=document.querySelector('#escrow a[href="#estimate"]');
if(escrow)escrow.addEventListener('click',()=>{service.value='Fix now, pay at escrow';updateBudgetForm();});
const aLink=document.querySelector('#assessment a[href="#estimate"]');
if(aLink)aLink.addEventListener('click',()=>{service.value='616-point property assessment';updateBudgetForm();});
const search=document.querySelector('#search');
const groups=[...document.querySelectorAll('#assessment details')];
const feedback=document.createElement('p');feedback.className='filter-result';feedback.setAttribute('role','status');search.after(feedback);
search.addEventListener('input',()=>{
  const q=search.value.trim().toLowerCase();let matches=0;
  for(const group of groups){
    const title=group.querySelector('summary').textContent.toLowerCase();
    let found=false;
    for(const item of group.querySelectorAll('li')){
      const show=!q||title.includes(q)||item.textContent.toLowerCase().includes(q);
      item.hidden=!show;
      if(show){found=true;matches++;}
    }
    group.hidden=!found;group.open=!!q&&found;
  }
  feedback.textContent=q?`${matches} matching checklist ${matches===1?'item':'items'}`:'';
});
