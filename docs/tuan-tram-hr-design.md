# Tuấn Trâm ERP HR design review

This review implements the approved Tuấn Trâm red/yellow/white HR HTML direction in the existing Vue application. The shared shell, menus, forms, tables, buttons, statuses, dashboard layouts, login/password reset and payroll displays use one visual system. Existing API client, route definitions, account store, business calculations and service mutations are unchanged. There is no demo-role picker in the production application; only roles already available in the authenticated store can be selected.

- Logo: identical to ERP Store; UI assets are bundled locally.
- Dashboard: reads the existing employee and payroll-run APIs; the department/working/leave breakdown is explicitly limited to the first 100 records. Errors and unavailable statistics are shown without fake counts. The old sample-only leave request widget is not an operational approval workflow.
- Employee directory: retained all existing data columns and real create/edit/deactivate actions, added read-only detail using the loaded row.
- Existing company, departments, calendar, timesheet, policies, salary components, templates, runs, results, slips and reset-password routes retain their original behavior. Wide tables scroll inside their containers; inputs stay within the responsive viewport.
- Manager grant/revoke is **not implemented or exposed by this design PR**; the HTML preview identified it as proposed. That separately reviewed security feature requires the ERP HR/Store bridge and release approval.
- Currency displays retain their stored currency; VND is presented with Vietnamese separators, without changing numeric form/API data. Existing EN locale and Chinese locale remain selectable.

## QA

Build: `npm ci` and `npm run build`.

Isolated responsive smoke:
```
npx playwright install chromium
npm run test:brand-ui
```
Optionally set `CHROMIUM_EXECUTABLE_PATH` to the Chrome executable. The script starts Vite on 127.0.0.1:4179, uses synthetic API fixtures, blocks non-local requests, signs in as all five existing roles, checks route rendering and full-page horizontal overflow at 320, 390, 820 and 1440 CSS px, tests detail/filter/delete-confirm cancel and mobile navigation. It never invokes production or creates real users. Existing monthly payslip fixture tests remain separate. Real production API/credentials and Safari hardware tests require a separate approved test run.
