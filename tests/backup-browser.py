from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
import json
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(args=['--no-sandbox'])
  ctx=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True,service_workers='block')
  ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base) or route.request.url.startswith('data:') else route.abort())
  page=ctx.new_page()
  page.goto(base)
  page.locator('#backup').evaluate("e=>e.closest('details').open=true")
  expect(page.locator('#storageStatus')).to_contain_text('Rosario Revelada',timeout=20000)
  photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg=='
  record={'id':'test-photo','date':1797120000000,'photo':photo,'title':'Foto ficticia','notes':'Nota ficticia','address':'Domicilio ficticio','category':'Arquitectura','geo':{'lat':-32.95,'lon':-60.66,'source':'import'}}
  def upload(records):
   page.locator('#backupFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps({'format':'rosario-revelada','version':1,'records':records}).encode()})
  def export():
   with page.expect_download() as info:
    page.locator('#backup').click()
   return json.loads(info.value.path().read_text())['records']
  upload([record])
  page.locator('#dialogCancel').click()
  assert export()==[]
  upload([record,{'id':'invalid'}])
  expect(page.locator('#toast')).to_contain_text('Registro inválido')
  assert export()==[]
  upload([record])
  page.locator('#dialogOK').click()
  expect(page.locator('#toast')).to_contain_text('1 fotografías importadas')
  rows=export()
  assert len(rows)==1 and rows[0]['photo']==photo and rows[0]['notes']=='Nota ficticia' and rows[0]['geo']['lat']==-32.95,rows
  upload([dict(record,title='No sobrescribir')])
  page.locator('#dialogOK').click()
  expect(page.locator('#toast')).to_contain_text('0 fotografías importadas')
  page.reload()
  page.locator('#backup').evaluate("e=>e.closest('details').open=true")
  expect(page.locator('#storageStatus')).to_contain_text('Rosario Revelada',timeout=20000)
  assert export()[0]['title']=='Foto ficticia'
  page.get_by_role('button',name='Editar',exact=True).first.click()
  page.locator('#notes').fill('Revisión no publicada')
  page.wait_for_function("async()=> (await read('settings','draft-editor'))?.fields.notes==='Revisión no publicada'")
  page.reload()
  expect(page.locator('#draftStatus')).to_contain_text('recuperado')
  expect(page.locator('#notes')).to_have_value('Revisión no publicada')
  assert page.evaluate("records[0].notes")==record['notes']
  page.locator('#cancel').click()
  page.locator('#dialogOK').click()
  expect(page.locator('#editor')).to_be_hidden()
  import base64
  page.locator('#galleryFile').set_input_files({'name':'ficticia.png','mimeType':'image/png','buffer':base64.b64decode(photo.split(',')[1])})
  page.locator('#title').fill('Foto sin guardar')
  page.wait_for_function("async()=> (await read('settings','draft-editor'))?.fields.title==='Foto sin guardar'")
  page.reload()
  expect(page.locator('#title')).to_have_value('Foto sin guardar')
  assert page.evaluate("draft.photo.size>0 && records.length===1")
  page.locator('#save').click()
  expect(page.locator('#editor')).to_be_hidden()
  page.reload()
  page.wait_for_function('records.length===2')
  expect(page.locator('#editor')).to_be_hidden()
  assert page.evaluate("async()=>!(await read('settings','draft-photo'))")
  browser.close()
finally:
 server.shutdown()
print('OK: fotografía, metadatos, cancelación, rechazo, deduplicación y persistencia.')
