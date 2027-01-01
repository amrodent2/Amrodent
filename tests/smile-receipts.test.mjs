import test from 'node:test';
import assert from 'node:assert/strict';
import {smileHistory} from '../lib/smile-receipts.js';

const context = {
  phone: v => String(v ?? '').replace(/\D/g, '').replace(/^972/, '0'),
  date: v => /^\d{4}-\d{2}-\d{2}/.exec(v)?.[0] || '',
  validName: v => /\p{L}/u.test(v),
  headerKey: v => v.trim().toLowerCase()
};
const contact = Object.freeze({
  id: 'existing-contact', phone: '0500000000', name: 'Earlier Name',
  source: 'Meta', campaign: 'earlier ad', status: 'booked', websiteRef: 'AMD-00000000'
});
const headers = ['id','date','name','phone','area','source','campaign','status','notes'];
const ref = n => 'AMD-' + String(n).padStart(24,'0');
const paid = 'smile:v1:52566587336858:52566587336859:52566587336860:fb';
const row = (n, campaign, {day='2027-01-01', name='Synthetic Entry', phone=contact.phone}={}) =>
  [ref(n),day,name,phone,'Private area','Website',campaign,'new','Private notes'];
const collect = (rows, leads=[contact]) => smileHistory([
  {range:"'Website Leads'!A1:Z1000",values:[headers,...rows]}
],leads,context);

test('each new receipt belongs to the original contact without changing its name, state or source', () => {
  const a = row(1, paid, {name:'Synthetic One'});
  const b = row(2, 'smile:v1:52566587336858:52566587336859:52566587336861:ig',
    {phone:'+972 50 000 0000', name:'Synthetic Two'});
  const events = collect([a,b,b]);
  assert.deepEqual(events.map(x => [x.leadId,x.ref,x.day,x.campaign,x.adset,x.ad,x.source]),[
    [contact.id,ref(2),'2027-01-01','52566587336858','52566587336859','52566587336861','ig'],
    [contact.id,ref(1),'2027-01-01','52566587336858','52566587336859','52566587336860','fb']
  ]);
  assert.deepEqual(events.map(x=>x.submittedName),['Synthetic Two','Synthetic One']);
  for (const event of events) {
    assert.deepEqual(Object.keys(event).sort(),
      ['leadId','ref','day','submittedName','campaign','adset','ad','source','adName','campaignName'].sort());
    assert.ok(Object.values(event).every(v => typeof v === 'string'));
  }
  assert.doesNotMatch(JSON.stringify(events),/Private|0500000000|Earlier Name|booked|earlier ad/);
});

test('legacy visits stay unattributed and display in descending Jerusalem calendar order', () => {
  const events = collect([
    row(3, 'smile_jerusalem_direct', {day:'2027-01-01T23:45:00Z'}),
    row(4, 'smile_jerusalem_ig'),
    row(5, 'smile_jerusalem_direct')
  ]);
  assert.deepEqual(events.map(x=>[x.ref,x.day,x.source,x.ad]), [
    [ref(3),'2027-01-02','direct',''],
    [ref(5),'2027-01-01','direct',''],
    [ref(4),'2027-01-01','ig','']
  ]);
});

test('skip test submissions, invalid receipts, missing contacts and unrelated forms', () => {
  const bad = row(6,paid);
  bad[0] = 'invalid';
  assert.deepEqual(collect([
    bad, row(7,paid,{day:'invalid'}), row(8,paid,{phone:'0500000001'}),
    row(9,'unrelated'), row(10,paid,{name:'--'}), row(11,paid,{phone:''}),
    ...['Test Lead','בדיקה','اختبار من العيادة','تجربة','sample','טסט'].map((name,i)=>row(12+i,paid,{name}))
  ]),[]);
});

test('isolate the Website Leads tab and reject ambiguous campaign columns', () => {
  const values = [headers,row(18,paid)];
  assert.deepEqual(smileHistory([{range:"'Leads'!A1:Z100",values}], [contact],context), []);
  assert.deepEqual(smileHistory([{range:"'Website Leads'!A1:Z100",values:[
    [...headers,'campaign'],row(18,paid)
  ]}], [contact],context), []);
  assert.deepEqual(smileHistory([], [contact], context), []);
});
