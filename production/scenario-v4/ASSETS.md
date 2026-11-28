# V4 — asset registry
 
Flow project: https://flow.google.com/project/9d5c55e4-b707-49b3-b852-77411ff81ec0. Previously saved character names/voices verified in historical production registry on ep01-production; recheck actual chips. Do not duplicate.
 
| Character | Original | Voice |
|---|---|---|
| @Amir | [amir.png](../../amir.png) | MYTEL_AMIR_FA |
| @Maliheh | [malihe.png](../../malihe.png) | MYTEL_MALIHEH_FA |
| @Nosratollah | [haj-nosratollah.png](../../haj-nosratollah.png) | MYTEL_NOSRATOLLAH_FA |
| @Zangi | [mr-zangi.png](../../mr-zangi.png) | MYTEL_ZANGI_FA |
| @Simo | [simo.png](../../simo.png) | MYTEL_SIMO_FA |
| @Dokmei | [mrs-dokmei.png](../../mrs-dokmei.png) | MYTEL_DOKMEI_FA |
| @Ghodrati | [ghodrati.png](../../ghodrati.png) | MYTEL_GHODRATI_FA |
| @AmirOlder | PENDING aged variant from Amir, no unapproved replacement | MYTEL_AMIR_OLDER_FA (required, not yet verified) |
 
Guest voice only; create/preview once before first required shot, no unnecessary visible face:
- Parvin: MYTEL_PARVIN_FA (create/preview once; older Iranian woman, medium-low calm voice)
- Ahmad: MYTEL_AHMAD_FA (create/preview once; older Iranian man, warm mellow voice, distinct from Nosratollah)
- Mina: MYTEL_MINA_FA (create/preview once; professional young/middle adult Iranian woman, matter-of-fact, distinct from Maliheh)
- Patient: MYTEL_PATIENT_FA (create/preview once; adult Iranian woman, frustrated but clear, distinct from other women)
 
| Environment ID | Intended alias | Evidence / instructions |
|---|---|---|
| AMIR_NIGHT | AmirBedroomNight | Exists on [ep01-production](https://github.com/DashSaman/mytel-Insta/blob/ep01-production/production/ep01/environments/amir-bedroom-night.png); check suitability. Flow tile observed as Empty bedroom at night; resolve real asset by picker, not literal unverified alias. Same modest room and black rotary prop. |
| LR_NIGHT | LivingRoomNight | Exists on [ep01-production](https://github.com/DashSaman/mytel-Insta/blob/ep01-production/production/ep01/environments/living-room-night.png); check suitability. Reuse existing plate only if clean and visually consistent. Must have one telephone table and no duplicate phone. |
| ENT_DAY | EntranceDay | Planned, NOT verified. Same family home's entrance, same door, wall and corridor geometry. |
| LR_DAY | LivingRoomDay | Planned, NOT verified. Day relight/derive from LivingRoomNight without changing furniture layout. |
| STREET_NIGHT | StreetNight | Planned, NOT verified. Same family home's facade, door and lit window; match EntranceDay/Eve geography; no modern cars/technology. |
| AMIR_DAWN | AmirBedroomDawn | Planned, NOT verified. Dawn relight of same AmirBedroomNight; same desk, camera axis and black phone. |
| LR_DAWN | LivingRoomDawn | Planned, NOT verified. Dawn relight of LivingRoomNight; same floor, walls, table and jack. |
| LR_EVE | LivingRoomEvening | Planned, NOT verified. Evening relight of same family room; preserve layout. |
| FLASHBACK_TABLE | FlashbackTable | Planned, NOT verified. Earlier home during move, boxes and disconnected line; distinguish memory with editorial tint, no young faces. |
| ENT_EVE | EntranceEvening | Planned, NOT verified. Relight EntranceDay; door opens inward on same hinge, not a different house. |
| LR_TRANSITION | LivingRoomTransition | Planned, NOT verified. Family room circa 1379 and early 1380s; same architecture, controlled era changes; keep anchor props where scripted. |
| STORAGE_DAY | StorageDay | Planned, NOT verified. One low shelf, box with distinctive frayed corner, doorway at consistent screen side. |
| STORAGE_NIGHT | StorageNight | Planned, NOT verified. Same storage geometry, darker lighting; box does not change position. |
| CLINIC_OFFICE | ClinicOfficeDay | Planned, NOT verified. Fictional 1405 clinic manager office; separate modern SIP desk phone; old yellow telephone is unplugged decorative object. |
| CLINIC_RECEPTION | ClinicReceptionDay | Planned, NOT verified. Fictional modern clinic reception; anonymous dashboard insert added in edit, no real patient data. |
 
## Physical continuity lock
- **ZangiPlain**: one matching ordinary mustard rotary phone, yellow handset/cord, separate wall line and jack. Human viewpoint no face/limbs; @Zangi in private object shots. Off-hook still/crop must not show handset on cradle as well. Simo is independent gray coiled character, NOT the working yellow handset cord.
- **AmirPhoneBlack**: matching black rotary phone, black receiver left hand/left ear, right index dials. Father uses yellow receiver right hand/right ear, left index dials. Maliheh yellow left hand/ear, right index dials. Physical handoff EP21. All handsets and props persist between shots, no reset.
- **DokmeiPlain** cream push-button, swap wall line at idle EP24. **GhodratiPlain** black brick mobile keypad/send/end. Mobile has no landline dial tone; caller hears ringback after send. Old phone remains offline after EP24.
- Portable borrowed evaporative cooler, cap, wrench, toolbox and folded romantic letter EP02–04. No handling powered electrical components. Separate travel-note envelope EP09, brown parcel and fixed sepia photo EP12, blue phonebook EP15, building sketch EP22–23. Do not generate legible real numbers, names or false text: use approved stills/locally composited inserts.
- Same cardboard box/frayed corner/shelf in EP26–29. Clinic: separate active SIP desk phone; antique disconnected. Fictional anonymous missed-call dashboard locally inserted, no actual patient data or metrics claims.
- Fixed formal wardrobe variant EP20–22, time-appropriate/torso-only EP26, approved aged AmirOlder EP28–30. No identity morph, save actual character/voice asset IDs.
- Official verified brand logo only in editing; never print on telephone hardware. No fabricated logos. Verify all referenced stills before rendering. Reuse existing plates if clean; relight same geometry for different time of day. Asset aliases are plans unless current picker verifies them.
