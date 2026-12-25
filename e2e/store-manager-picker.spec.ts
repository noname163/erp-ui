import { expect,test } from '@playwright/test'

test('ADMIN chooses an exact trip and verified employee before grant and revoke',async ({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('erp.auth',JSON.stringify({isAuthenticated:true,user:{name:'Fixture admin',roles:['ADMIN']},roles:['ADMIN']}))
    localStorage.setItem('erp.role','ADMIN')
  })
  let version=0, active=false
  await page.route('**/api/**', async route=>{
    const req=route.request(), path=new URL(req.url()).pathname
    if(path.endsWith('/lookup')) return route.fulfill({json:{id:17,code:'DEL-17',route:'Tuyến Chợ',date:'2026-12-25'}})
    if(path.endsWith('/candidate')) return route.fulfill({json:{accountId:3,profileId:5,name:'An Nguyễn'}})
    if(path.endsWith('/trips/17')){
      const body=req.postDataJSON()
      expect(body.version).toBe(version)
      expect(body.accountId).toBe(3)
      expect(req.headers()['x-store-manager-csrf']).toBe('fixture')
      active=body.active; version++
      return route.fulfill({json:{}})
    }
    return route.fulfill({json:{grants:version?[{tripId:17,accountId:3,profileId:5,active,version}]:[],csrfToken:'fixture'}})
  })
  await page.goto('/store-trip-managers')
  await page.getByLabel('Mã chuyến Store').fill('DEL-17')
  await page.getByRole('button',{name:'Tìm chuyến'}).click()
  await expect(page.getByText('DEL-17 · Tuyến Chợ · 2026-12-25')).toBeVisible()
  await page.getByLabel('Email nhân viên HR').fill('an@example.test')
  await page.getByRole('button',{name:'Kiểm tra nhân viên'}).click()
  await expect(page.getByText('Nhân viên đã xác minh: An Nguyễn')).toBeVisible()
  await page.getByLabel('Lý do').fill('Fixture grant')
  await page.getByRole('button',{name:'Cấp quyền',exact:true}).click()
  await page.getByRole('button',{name:/Chuyến 17/}).click()
  await page.getByLabel('Lý do').fill('Fixture revoke')
  await page.getByRole('button',{name:'Thu hồi quyền',exact:true}).click()
  await expect(page.getByRole('status')).toHaveText('Đã thu hồi quyền.')
  expect(version).toBe(2)
})
