# Security Findings and Defects
**Project:** Concord Group — Operation Bulletin & Line Layout
**Date:** 2026-12-29
**Status:** Sets 1 to 5 are waiting for review. The other findings are open and need an approved plan first.

This work is separate from the UI redesign. Keep this file inside the company: it describes weaknesses that may exist on the live server.

## How this was checked
- **Tested:** run on the development PC with a stand-in database. No real data was used or changed.
- **Read:** found by reading the server code, not run.
- The live server was not tested. It may run older code, so compare its version with this list.

## Summary
| ID | Finding | Severity | Evidence | State |
|---|---|---|---|---|
| S1 | Any logged-in user can reset anyone's password, including a SuperAdmin's | Critical | Tested | Changed locally (Set 4), needs review |
| S2 | Anyone could register as Admin or SuperAdmin | Critical | Read; local fix tested | Changed locally, needs review |
| S3 | 25 actions that change data needed no login | Critical | Read; local fix tested | Changed locally, needs review |
| S4 | A normal User can stop the server with a refused request | High | Tested | Open |
| S5 | Many changes need a login but no particular role | High | Read | Open, needs decisions |
| S6 | Most data and stored files can be read without a login | High | Read | Open, needs decisions |
| S7 | Test and diagnostic addresses are open | Medium | Read | Open |
| S8 | Blocking a user or changing a role takes up to 3 hours to apply | Medium | Read | Open |
| S9 | Any user can open another user's notification | Medium | Read | Open |
| S10 | No limit on login attempts, and errors reveal valid usernames | Medium | Read | Open |
| S11 | Some changes have no input checks | Low | Read | Open; password reset fixed in Set 4 |
| S12 | Any website origin is accepted, and errors include code details outside production | Low | Read | Open |

S1 and S2 together matter most. With open registration, an outsider could create a normal account and then reset a SuperAdmin's password. Set 1 and Set 4 close this once they are released.

## Backend changes awaiting review
Nothing is committed. The changes are in the working folder, so the local server is running them. Each set has its own patch in `docs/change-sets`, and each applies without the others, except Set 5, which needs Set 3.

### Set 1 — Login and admin checks (from Phase 1)
**Decision (2026-12-29):** keep for review, separate from the UI work.

| Change | Files in `server/` |
|---|---|
| New admin check | `middlewares/RequireAdmin.js` |
| Admin roles refused at registration (S2) | `controllers/UserController.js` |
| Login added to 25 actions (S3). The three department actions also need an admin | `Routes/`: `AttachmentFolderRoutes`, `JigFolderRoutes`, `DepartmentRoutes`, `HelperMediaRoutes`, `SubOperationMediaRoutes`, `MachineRoutes`, `OperationBulletinRoutes`, `Workstation` |
| Admin needed to delete a main operation | `Routes/OperationBulletinRoutes.js` |

The patch also holds six client requests that must send the login cookie: `UploadMachine`, `AddOpExcel`, `AddSubOperation`, `ViewWorkstations`, `HelperWorkstations` (two). Release client and server together.

**Review results.** Real server code, separate test database:

| Check | Result |
|---|---|
| Login as User, Admin and SuperAdmin; wrong password; unknown user; blocked user; logout | Passed |
| All 26 changed actions without a login, with a forged cookie and with an expired cookie | All refused (401) |
| User on the four admin-only actions | Refused (403) |
| User on the other 22; Admin and SuperAdmin on all 26 | Let through by the login and role checks. Tested with missing records and empty forms, so real saves and uploads are still untested |
| Registration as SuperAdmin, Admin, unknown category, User | Refused, refused, refused, accepted |
| Factory list without a login (needed by registration) | Still works |
| Factory deletion without a login, and as User | Refused (401) |

This set does not fix S4: some of these actions could already fail badly, as listed there and in D3 and D6.

### Set 2 — Factory deletion protection (D4)
**Decision (2026-12-29):** approved as a separate, high-priority fix. Ready for review.

- **File:** `controllers/FactoryController.js` only. No schema change or migration.
- **Rule:** a factory with any department, user or style is not deleted. The reply is 409 with the reason, for example "it still has 2 departments, 1 user, 1 style". Nothing is removed automatically.
- **Relationships:** these three are the only tables with a foreign key to `factories`. Operation bulletins, layouts, helpers and media belong to a style, so a factory that has them always has a style.
- **Simultaneous requests:** the factory row is locked while the records are counted and the factory is deleted. A request that links a new record waits, then fails because the factory is gone. A deletion waits for a record that is still being saved, then is refused. This relies on the database's foreign keys, so confirm that the live database has the same three.
- **Release this before or with the Factory page.** The new delete dialog says that a factory in use can't be deleted.
- **Effect to know:** each new factory starts with two departments. They must be deleted before the factory can be.

| Check | Result |
|---|---|
| Factory with all three, and with only a department, user or style | Refused, nothing removed. Same for SuperAdmin |
| Factory with no linked records; the same factory again | Deleted; then 404 |
| Record being saved while the deletion arrives (each of the three) | Deletion waited, then was refused |
| 60 races between adding a record and deleting | No saved record was ever lost |
| Three deletions at once | One 200, two 404 |
| Factory page: reason shown, list unchanged | Passed |

### Set 3 — Customer and season deletion protection (D7)
**Decision (2026-12-29):** approved as a separate change. Ready for review.

- **Patch:** `6-customer-and-season-deletion-protection`.
- **Files:** `controllers/CustomerController.js`, `controllers/SeasonContorller.js`, new `utils/deleteIfUnused.js`. No schema change or migration.
- **Rule:** same as factories. A record in use is not deleted; the reply is 409 with the reason, for example "it still has 1 season, 1 style". Nothing is removed automatically.
- **Relationships:** every table with a foreign key to `customers` or `seasons` is counted.

| Deleting | Is refused while it has | Why this covers the rest |
|---|---|---|
| Customer | Seasons, styles | Operations, bulletins, layouts, helpers and media belong to a style |
| Season | Styles, layouts | `layout` has its own link to a season, so counting styles alone would miss some layouts |

- **Also fixed in these two deletions:** a normal User now gets a clear refusal. Before, the customer request stopped the server (S4) and the season request never got a reply (D6). A missing record now returns 404 (D8).
- **Simultaneous requests:** handled as in Set 2, and also relies on the live database having the same foreign keys. Confirm the four links above.
- **Release this before or with the Season page.** Both delete dialogs say that a record in use can't be deleted.

| Check | Result |
|---|---|
| Customer and season with a full chain down to workstations, helpers and media, as Admin and SuperAdmin | Refused. Every table in the database was identical before and after |
| Each of the four links on its own | Refused, nothing changed |
| Unused customer and season; the same ones again | Deleted, no other table changed; then 404 |
| No login, forged login, normal User | Refused (401), server keeps running |
| Record being saved while the deletion arrives (each of the four) | Deletion waited, then was refused |
| 60 races between adding a record and deleting | No saved record was ever lost |
| Three deletions at once | One 200, two 404 |
| The same season deletion without the check | The database deleted its layout, so the risk was real |

### Set 4 — Password reset protection (S1)
**Decision (2026-12-29):** the user allowed a separate, high-priority fix. Ready for review.

- **Patch:** `8-password-reset`. No schema change or migration.
- **Files:** `controllers/UserController.js`, `Routes/UserRoutes.js`, `validators/UserValidations.js`, and in the client `ManageUsers.jsx` (the form now asks for 6 characters, like the server).
- **Rule (decided 2026-12-29):** an Admin may reset normal Users. A SuperAdmin may reset Users and Admins. Everything else is refused, including SuperAdmin to SuperAdmin and any other role. The page disables the button for the same roles.
- **Current role:** the requester's role and status are read from the database, not from the login cookie. A blocked or demoted admin is refused at once, even with an old login.
- **Also:** a password needs at least 6 characters, a missing user returns 404, and the server log records which user ID reset which.
- **Way around it, still open:** changing a role has no such limit. In a test, an Admin turned another Admin into a User, reset the password and turned them back. An Admin may also block or delete another Admin. See A11.
- **No way to change your own password:** none exists in the app, for any role. Before Set 4, admins could use this reset for their own account; now they can't. A SuperAdmin who forgets theirs needs someone with database access. See A12.
- **Scope:** an Admin may reset Users of every factory, because the page has no factory limit today. See A13.
- **Not covered:** the person whose password was reset stays logged in elsewhere until their login expires (S8).
- A comment that looked like a leftover password was removed from `UserController.js`. It is still in the Git history. If it was ever a real password, change that password.

| Check | Result |
|---|---|
| User, Admin and SuperAdmin, each resetting a User, an Admin and a SuperAdmin, by direct request | All nine as in the rule. Refused resets left the password unchanged |
| Own password, and a user with an unknown role | Refused (403) |
| No login, forged login, expired login | Refused (401) |
| Admin blocked or demoted after logging in | Refused (403) |
| Missing, short or non-text password | Refused (422) |
| User that does not exist | 404 |
| Manage Users page: short password, successful reset, button per role | Passed |

34 server checks and 5 page checks, on a separate test database.

### Set 5 — Style deletion protection (D10, D11)
**Decision (2026-12-29):** approved as a separate change. Ready for review.

- **Patch:** `9-style-deletion-protection`. It needs Set 3 first, because it extends `utils/deleteIfUnused.js`. No schema change or migration.
- **Files:** `controllers/StyleController.js`, `utils/deleteIfUnused.js`, new `utils/storageCleanup.js`, and one line in `.gitignore` for its list.
- **Rule:** a style in use is not deleted. The reply is 409 with every reason, for example "it still has 3 main operations, 12 sub-operations, 1 layout, 3 attached files". Nothing is removed automatically.
- **Relationships:** the database has ten links to `styles`. Nine block the deletion: main operations (with their sub-operations), layouts, helpers, attached files, folder documents, and operation and helper images and videos. The tenth holds the style's own drawings, which are deleted with it.
- **Not a database link:** attachments in Innovations can name a style number as text. All 11 real records leave it empty, so it is not checked.
- **Drawings:** removed from storage only after the database has saved the deletion, and only if no record in any of the ten file tables still uses them.
- **When storage fails:** the file is written to a list before the deletion is saved, and tried again after 1, 5 and 30 minutes, then 2, 12 and 24 hours, and daily after that. The list survives a restart. Each attempt is logged.
- **Editing a style (D11):** a replaced or removed drawing now also stays in storage until the change is saved.
- **Before release:** the server process must be able to write to `server/temp`, and a new release must not empty that folder. `STORAGE_CLEANUP_FILE` can point elsewhere. Several server processes would each need their own list.
- **Release this before or with the Style page.** Confirm that the live database has the same ten links.

| Check (separate test database, stand-in storage) | Result |
|---|---|
| Each of the nine links on its own, and a full chain, as Admin and SuperAdmin | Refused. All tables and storage identical before and after |
| Unused style | Deleted with its drawings, nothing else changed |
| No login, forged login, normal User; missing style; three deletions at once | 401; 404; one 200 and two 404 |
| Drawing shared with another record | Kept |
| Storage fails, then the server restarts | Style deleted, file tried again and removed |
| Database fails at the last step | Nothing changed, drawing kept |
| The list can't be saved | Deletion rolled back |
| Record being saved while the deletion arrives (each of the nine), and 63 races | No saved record was ever lost |
| Editing: failed upload, replaced drawing, removed drawing | Old file kept after a failure, removed after a save |

43 server checks, all passed. The real storage service was not used.

## Findings

### S1 — Password reset has no role check
- **Endpoint:** `PUT /api/user/resetPassword/:userId`
- **Expected:** the rule in Set 4.
- **Impact:** full account takeover from any normal account.
- **Test:** a normal User's request returned 200 and changed the SuperAdmin's password. Blocking a user with the same account was refused.
- **Fix:** done locally in Set 4.

### S2 — Registration accepted admin roles
- **Endpoint:** `POST /api/user/register`
- **Expected:** open registration creates normal Users only.
- **Impact:** full control for anyone who could reach the server.
- **Fix:** the local change refuses Admin, SuperAdmin and unknown categories. Also decide whether registration should stay open or need approval, and review the existing admin accounts.

### S3 — Changes possible without a login
- **Expected:** a login at minimum. Department changes need an admin. Roles for the rest are covered in S5.
- **Impact:** anyone who could reach the server could change or delete production data and media.
- **Fix:** review the local change. Affected endpoints:

| Area | Endpoints |
|---|---|
| Departments | `POST /api/departments/`, `PUT` and `DELETE /api/departments/:department_id` |
| Workstations (`/api/workstations`) | `POST /addEmptyWorkstation/:layoutId`, `PUT /createWorkstation/:id`, `PUT /renameWorkstation/:workstationId`, `DELETE /deleteWS/:id`, `POST /addSubOperationToWorkstation/:wsId`, `DELETE /deleteSubOperation/:subOpId/:wsId`, `DELETE /deleteHOperation/:helperId/:wsId`, `PUT /sequence-update` |
| Sub-operation media (`/api/subOperationMedia`) | `DELETE /deleteVideo/:so_media_id`, `POST /uploadImages`, `DELETE /deleteImage/:so_img_id`, `POST /uploadTechPack`, `DELETE /deleteTechPack/:so_tech_id` |
| Helper media (`/api/helperOpMedia`) | `DELETE /deleteVideo/:ho_media_id/:deleteVideo`, `POST /uploadImages`, `DELETE /deleteImage/:ho_img_id` |
| Folders | `DELETE /api/attachment-folder/delete-att-folder/:folderId`, `PATCH /api/attachment-folder/rename-att-folder/:folderId`, `DELETE /api/jig-folders/delete-jig-folder/:folderId`, `PATCH /api/jig-folders/rename-jig-folder/:folderId` |
| Excel import | `POST /api/machine/uploadExcel`, `POST /api/operationBulleting/uploadExcel` |

### S4 — A refused request can stop the server
- **Cause:** the role check throws an error outside the function's `try` block. Nothing catches it, so Node.js exits.
- **Expected:** a normal User receives "not allowed" and the server keeps running.
- **Impact:** the app goes down for every factory until the server restarts. The pages normally hide these buttons, so a direct request is needed.
- **Test:** done with `deleteSubOperation`; the process exited. The others have the same code pattern.
- **Second cause (tested):** `POST /api/machine/uploadExcel` without a file also stops the server, for any logged-in user. Before Set 1 it did not need a login. The controller must check that a file arrived.
- **Fix:** pass the error on with `return next(error)`, or use one shared role check on the routes.

| Area | Endpoints |
|---|---|
| Customers (`/api/customers`) | `POST /createCustomer`, `PUT /editCustomer/:id`. `DELETE /deleteCustomer/:id` is fixed in Set 3 |
| Factories (`/api/factories`) | `POST /createNewFactory`, `PUT /updateFactory/:id` |
| Machines (`/api/machine`) | `POST /createMachine`, `PUT /editMachine/:mId`, `DELETE /deleteMachine/:mId` |
| Operations (`/api/operationBulleting`) | `POST /create/main-operation`, `POST /create/sub-operation`, `PUT /edit-main-operation/:id`, `DELETE /deleteBO/:id`, `DELETE /delete-sub-operation/:id`, `POST /createHelperOps` |

### S5 — Login needed, but no role checked
- **Impact:** a normal User can make these changes with a direct request, even where the page hides the button.
- **Fix:** confirm the "Expected" column, then apply one shared role check. These are suggestions, not decisions.

| Endpoints | Suggested requirement |
|---|---|
| `/api/needleType`: `createNT`, `editNT`, `deleteNT` | Admin or SuperAdmin, like other master data |
| `/api/thread`: `createThread`, `editThread`, `deleteThread` | Admin or SuperAdmin |
| `PUT /api/operationBulleting/edit-sub-operation/:id` | Admin or SuperAdmin; adding and deleting already need it |
| `/api/operationBulleting`: `uploadExcel`, `saveOperations/:styleId` | Admin or SuperAdmin; manual creation already needs it |
| `PUT /api/operationBulleting/update-technical-data` | Decide: IE users may need it |
| `POST /api/machine/uploadExcel` | Admin or SuperAdmin; adding one machine already needs it |
| Workstation changes listed in S3 | Decide: creating helper workstations already needs an admin |
| Media deletion listed in S3 | Admin or SuperAdmin, or the uploader |
| Creating, renaming and deleting attachment and jig folders | Decide: uploader or admin for rename and delete |
| Media uploads | Any logged-in user |

Attachment, jig and special-video files work the other way: only the uploader can delete them, not even an admin. Confirm whether admins should be able to.

### S6 — Data readable without a login
- **Impact:** anyone who can reach the server can read styles, operations, SMV, layouts and media, and download the Excel lists. This includes customer designs.
- **Expected:** a login for everything except what the registration and login pages need.
- **Fix:** add the login check area by area, after the matching client requests send the login cookie. Several do not today, including Dashboard and the machine list, so a server-only fix would break those pages.

| Area | Endpoints |
|---|---|
| Stored files | `GET /api/b2-files/*` returns any file in the storage bucket whose name is known |
| Network shares | `/videos`, `/subop-images`, `/techpacks`, `/documents` |
| Exports | `GET /api/styles/getExcel`, `GET /api/machine/getExcel`, `GET /api/operationBulleting/generate-technical-data/:styleId` |
| Styles | all `GET` under `/api/styles`, and `POST /api/styles/getStylesMo` |
| Operations | `GET /api/operationBulleting/getAllOB`, `/getOB/:styleId`; all under `/api/sub-op`, `/api/helperOp`, `/api/media` |
| Workstations and layouts | `GET` under `/api/workstations`; under `/api/layout`: `getLaSubOperations`, `getLaHelperSubOperations`, `getLayouts` |
| Media lists and folders | `GET` under `/api/subOperationMedia`, `/api/helperOpMedia`, `/api/attachment-folder`, `/api/jig-folders` |
| Machines, customers, seasons, dashboard | all `GET` under `/api/machine`, `/api/customers`, `/api/customerTypes`, `/api/seasons`, `/api/dashboard` |
| Must stay open while registration is open | `GET /api/factories/getFactories`, `GET /api/departments/:factory_id`, `GET /api/user/getUserCategories` |

`GET /api/departments/:department_id` can never be reached, because the factory route above it has the same shape.

### S7 — Open test and diagnostic addresses
- **Endpoints:** `POST /api/test/test-video-upload` (stores a file), `GET /api/test/storage-diagnostics`, `POST /api/machine/test-upload`, `GET /api/b2-test`, `GET /api/csrf-token`
- **Impact:** strangers can store files and see details about server storage. `b2-test` and `csrf-token` appear to fail every time.
- **Expected:** not available on the live server.
- **Fix:** remove them, or allow them only in development. The client's test page uses `test-video-upload`.

### S8 — Old permissions stay valid
- **Affected:** every endpoint that needs a login.
- **Cause:** the role is stored in the login cookie for 3 hours and not checked again. Logging out only clears the cookie in that browser.
- **Impact:** a blocked or demoted user keeps their access until the cookie expires.
- **Fix:** check the user's current status and role on each request, or at least before changes.

### S9 — Notifications are not limited to their owner
- **Endpoint:** `GET /api/user/get_notification/:ntfId`
- **Impact:** a user can open another user's notification and mark it as read.
- **Fix:** look the notification up by both its ID and the logged-in user.

### S10 — Login attempts are unlimited
- **Endpoints:** `POST /api/user/login`, `POST /api/user/register`
- **Impact:** passwords can be guessed, and separate "Invalid username" and "Invalid password" messages confirm which usernames exist.
- **Fix:** limit attempts and use one message for both. A rate-limit package would be a new dependency and needs approval.

### S11 — Missing input checks
- **Endpoints:** `PUT /api/customers/editCustomer/:id`, `PUT /api/seasons/editSeason/:id`, needle type and thread changes, department changes, `PUT /api/user/resetPassword/:userId`
- **Impact:** poor-quality or empty values can be saved, unless the controller or database refuses them.
- **Fix:** reuse the existing validators. `NeedleTypeValidator.js` exports its rules under the wrong name (`customerValidator`), so correct that first.

### S12 — Broad browser access and detailed errors
- **Affected:** all endpoints (`server/index.js`).
- **Impact:** any website origin is accepted with login cookies. The cookie's `SameSite=Strict` setting blocks most misuse. Error replies include code details unless `NODE_ENV` is `production`.
- **Fix:** list the allowed client addresses, and confirm `NODE_ENV=production` on the live server.

## Corrected finding
**Validation middleware (was B10).** It was reported that an invalid form could still be processed, because `ValidateUser.js` calls `next()` again after an error. That was based on reading the code. **Testing showed it is not true:** invalid factory and customer requests returned 422 and the controller did not run. Repeated for factories with the real server code and a test database: 422, and nothing was saved. Adding `return` before `next(error)` would be a harmless tidy-up.

## Functional defects
| ID | Defect | Endpoint | Recommended action |
|---|---|---|---|
| D1 (B2) | Bulletin reorder sends `operation_id`, but the server needs `workstation_id` and rejects it | `PUT /api/workstations/sequence-update` | Investigate separately. Do not change the saving logic during the redesign |
| D2 (B11) | The client calls addresses that do not exist | `/api/workstations/deleteHelper`, `/delete-helper-suboperation`, `/rename-helper-workstation`; `/api/subOperationMedia/uploadFolder`, `/deleteFolderDocument`; `/api/layout/save-operations` | Confirm which features are still wanted |
| D3 (B12) | No reply when deleting a main operation fails, so the page keeps waiting | `DELETE /api/operationBulleting/delete-mo/:opId` | Pass the error on |
| D4 | **Fixed locally, awaiting review (Set 2).** Deleting a factory also deleted its departments, user accounts and styles, with their operations and layouts. The checks that would refuse this were commented out. Confirmed on test data | `DELETE /api/factories/deleteFactory/:id` | Review and release Set 2 |
| D5 | A department name under 3 characters is refused without a reason (tested). A rename to a name already used in the factory is not checked (found by reading the code) | `POST /api/departments`, `PUT /api/departments/:id` | Add a validator and the same duplicate check that adding has |
| D6 | No reply when renaming an attachment folder fails (tested), or when a normal User tries to add or edit a season (found by reading the code), so the page keeps waiting. Deleting a season had the same defect, fixed in Set 3 | `PATCH /api/attachment-folder/rename-att-folder/:folderId`, `POST /api/seasons/createSeason`, `PUT /api/seasons/editSeason/:id` | Pass the error on |
| D7 | **Fixed locally, awaiting review (Set 3).** Deleting a customer also deleted its seasons and styles, with their operations and layouts. Confirmed for customers on test data. If a style has sub-operation media, the database refuses, nothing is deleted, and the server gives a general error without the reason. Deleting a season also deleted its styles and layouts; confirmed for layouts on test data | `DELETE /api/customers/deleteCustomer/:id`, `DELETE /api/seasons/deleteSeason/:id` | Review and release Set 3 |
| D8 | **Fixed for deleting (Set 3), open for editing.** Deleting or editing a customer or season that no longer exists returned a server error instead of "not found", because `error.status(404)` is called as a function. Editing a missing customer sets no status at all. Found by reading the code | `PUT /api/seasons/editSeason/:id`, `PUT /api/customers/editCustomer/:id` | Set `error.status = 404` in both |
| D9 | Editing a season ignores a changed customer but reports success. Found by reading the code. The new form no longer offers the choice | `PUT /api/seasons/editSeason/:id` | Decide whether a season may move to another customer. Its styles would keep the old one |
| D10 | **Fixed locally, awaiting review (Set 5).** Deleting a style removed everything that belongs to it, without a check. Confirmed on test data: operations, sub-operations and their media records, layouts, workstations, helpers and tech packs. Details below | `DELETE /api/styles/deleteStyle/:id` | Review and release Set 5 |
| D11 | **File order fixed locally (Set 5); double records still open.** Saving a replaced or removed style image deletes the old file from storage before the change is saved. If saving fails, the image is lost. If a style has two "front" records, the code picks one of them, so the wrong one may be removed. At least one real style has two. Found by reading the code | `PUT /api/styles/editStyle/:id` | Clean up double records after review |
| D12 | The Style Documents page asks for an address that does not exist, so it can't load. No page links to it | `GET /api/subOperationMedia/getFolderDocuments` | Confirm whether the page is still wanted |
| D13 | No reply when a style does not exist, so a page would keep waiting. Found by reading the code | `GET /api/styles/getStyle/:styleId` | Return 404 |
| D14 | **Deleting a machine also deletes its operation links and needle, looper and thread records, without a check.** Confirmed on test data by direct request. If the database refuses, the server never replies (tested). A missing machine is reported as deleted (read) | `DELETE /api/machine/deleteMachine/:mId` | Use `utils/deleteIfUnused.js`, as for customers. **Needs approval** (A14) |
| D15 | **Style 1750:** its image record `755fa56d-fc72-42ad-898e-c5f5a25fc928` (front, from 2026-02-10) points to `StyleImages/1750_front_1770777956250.PNG`, which is missing from storage. Its other front image works. The record was not changed | Data, not code | Find the original file, or approve removing this one record |
| D16 | Editing a machine: a breakdown date can't be cleared, and a missing machine is reported as updated (both tested) | `PUT /api/machine/editMachine/:mId` | Save the empty date; return 404 |
| D17 | Reading one machine always fails, because three models are not imported (tested: 500). No page uses it now | `GET /api/machine/getMachine/:id` | Import them, or remove the address |
| D18 | The upload accepts .xls by name, but the server can only read .xlsx. The page now says so | `POST /api/machine/uploadExcel` | Decide whether to refuse .xls |
| D19 | Editing a sub-operation removes its machine link when no `machine_id` is sent (read). The new page sends it | `PUT /api/operationBulleting/edit-sub-operation/:id` | Leave the link alone when nothing is sent |
| D20 | Any logged-in user can add, change and delete needle types and threads (read) | `/api/needleType`, `/api/thread` | Decide the role together with A2 |
| D21 | Any user can read the details of any notification by its number, because the owner is not checked (read) | `GET /api/user/get_notification/:ntfId` | Check the owner |
| D22 | No reply after some errors, so a page would keep waiting (read) | Technical data and helper workstations | Pass the error on |
| D23 | The thread chosen for needle 1 can be stored in a field that the operation list does not return (read) | `GET /api/operationBulleting/getOB/:styleId` | Agree on one field |
| D24 | The address that lists styles for the dashboard returns 20 only (read). The new page uses the full list | `/api/dashboard` | None needed, or remove it |
| D25 | Operations and sub-operations of a style are returned without a fixed order. On test data the same style came back once in order and once reversed (tested) | `GET /api/operationBulleting/getOB/:styleId` and `/api/workstations/getWorkstations/:styleId` (the bulletin, tested too) | Agree on the order, then sort in the query. Separate server change |
| D26 | A storage connection stays open when a browser leaves a video or jumps in it (tested with stand-in storage: every jump left one open). By reading the code, the storage library allows 50 at once and drops one after 30 idle seconds, so many viewers could make videos wait | `GET /api/b2-files/*` | Close the storage stream when the reply closes |
| D27 | A storage connection that is idle, such as during a long pause, is dropped without ending the reply, so the browser waits forever (reproduced with stand-in storage and a short limit). The new player connects again after about 6 seconds | `GET /api/b2-files/*` | End the reply when the storage stream fails |
| D28 | The needle size is stored as the needle count. Both forms that add an operation ask for "Needle size" and send it as needleCount. The Excel report prints it under "No Of Needles", and the edit page calls it "Needle count" | `OperationBuletinController.js`, `AddSubOperationOB`, `OperationBulleting`, `EditSubOperationPage` | Decide which number belongs where, then correct the forms, the server and the stored values together. Needs approval, because it changes data |
| D29 | Stitches per inch holds almost only 3, 6 and 46 in the real data (2,148 of 2,160 values). The field itself is stored and shown correctly, but 46 on bartack machines is not a usual stitch density | Real data, read only | Ask the IE team what these numbers mean before changing anything |
| D30 | A file over 500 MB is sent completely and written to storage, and only then refused by the database, so it stays in storage without a record. The upload window now refuses such files first; the server still accepts them (found by reading the code) | `POST /api/attachment/attachment-media/upload`, `POST /api/jig-operations/upload-jig-operation-media` | Set the limit in the upload settings of the server |
| D31 | The server ignores the name typed at upload and stores the file's own name. Handled in the client: the file is now sent under the typed name | Same addresses | None needed while the client does this |
| D32 | No reply when reading the files or folders of attachments fails, so a page would wait forever. The new pages stop waiting after 30 seconds (found by reading the code) | `GET /api/attachment/attachment-media/:folderId`, `GET /api/attachment-folder/get-folders` | Answer with an error |

### D10 — What deleting a style did before Set 5
| Test style had | Result |
|---|---|
| Only an image | Deleted |
| Operations, layout, workstation, helper with media, tech pack | Everything deleted with it, without a warning from the server |
| Media or images on its own operations | Deleted with it |
| A sub-operation folder, or media linked to another style's operation | The database refused and nothing was deleted, **but the style's image files were already gone from storage** |

- Images are removed from storage before the database is asked. After a refused deletion the style remains, but its drawings are lost for good.
- Tech pack files stay in storage after their records are deleted.

## Suggested order
1. Sets 1 to 5, then D14. Release these before the redesign if the live server has the same gaps.
2. S4.
3. S7 and S9.
4. S5, after the role decisions.
5. S6 and S8, together with the client changes.
6. S10 to S12, then the other defects.

## Decisions needed
The five decisions in the remediation plan are marked **P1** to **P5**.

| ID | Question |
|---|---|
| A1 | Keep, change or remove the uncommitted server changes? **Answered: keep for review** |
| A2 | **P4.** User's proposal: master data for admins; workstations and suitable imports also for IE users, within their factory. Still to confirm per action. Which roles may do each action in S5, mainly needles, threads, workstations and Excel imports: admins only, or IE users too? |
| A3 | **P2.** User's proposal: administrator approval. A plan is ready for review. Should registration stay open, need approval, or be closed? Recommended: approval, but that is a new feature with its own plan |
| A4 | **P3.** User's proposal: login by default. Checked: machine QR labels hold plain text (number, name, status), so they need no public page. Only login, registration and its three lists need to stay open. Still to confirm: shared screens without a login. Should media and bulletins be readable without a login anywhere, for example through machine QR codes? |
| A5 | May admins delete attachment, jig and special-video files uploaded by others? |
| A6 | Should a factory with users or styles be impossible to delete (D4)? **Answered: yes, for any linked record** |
| A7 | **P1.** Should customers and seasons that are in use be protected the same way (D7)? **Answered: yes, see Set 3** |
| A8 | **P5.** User's preference: a maintained package. `express-rate-limit` is proposed and needs approval. Limit login attempts (S10) with a small new package, or with a simple limit written in the project? |
| A9 | Should a style with operations, layouts, helpers or files be impossible to delete (D10)? **Answered: yes, see Set 5** |
| A10 | May an Admin reset another Admin's password? **Answered: no, see Set 4** |
| A11 | Should only a SuperAdmin change the role of, block or delete an Admin? Recommended: yes. Otherwise the password rule can be bypassed |
| A12 | Should users be able to change their own password after entering the current one? Recommended: yes, as a small new feature |
| A13 | Should an Admin manage users of their own factory only? Today: all factories |
| A14 | Should machines in use be protected from deletion like styles (D14)? Recommended: yes |
