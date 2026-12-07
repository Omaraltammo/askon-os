# AskON Finance API (Cloudflare Worker)

الوسيط الوحيد بين قسم المالية في AskON OS وملف Google Sheet المالي.

- يتحقق من دخول الشخص عبر Supabase (نفس دخول OS).
- يقرأ صلاحياته من تاب `Permissions` في الشيت (صاحب الحساب `OWNER_EMAIL` مدير دائماً).
- يرجّع فقط الأقسام المسموحة، ويقبل التعديل فقط حيث يُسمح.
- كل تعديل يُسجَّل في تاب `Log`.

## الإعداد
| المتغير | النوع | القيمة |
|---|---|---|
| `SHEET_ID` | var | معرّف الشيت الرسمي |
| `SUPABASE_URL` | var | رابط مشروع Supabase |
| `SUPABASE_ANON_KEY` | var (اختياري) | المفتاح العام؛ إن لم يُضبط يرسله التطبيق |
| `OWNER_EMAIL` | var | بريد صاحب الحساب |
| `ALLOWED_ORIGINS` | var | `https://os.askonltd.com` |

العنوان: `https://finance-api.askonltd.com` (Custom Domain على Cloudflare).
| `SA_EMAIL` | var | بريد حساب الخدمة في Google Cloud |
| `SA_PRIVATE_KEY` | **secret** | المفتاح الخاص لحساب الخدمة (يُلصق في Cloudflare فقط) |

الشيت يجب أن يكون مشاركاً مع `SA_EMAIL` كمحرّر، ومع صاحب الحساب فقط.

## المسارات
`GET /me` · `GET /data` · `POST /cashbox` · `POST /projects` · `POST /work` · `POST /jobs` · `GET /admin` · `POST /admin/settings` · `POST /admin/access`
