import { TOWN_TRANSLATIONS, type LangCode } from '../data/translations.ts';

export interface TranslatableRegistrationData {
  receiptId?: string;
  lang?: LangCode;
  parentName: string;
  parentEmail?: string;
  parentContact: string;
  childName: string;
  childGender?: string;
  childBirthYear?: string;
  childNationality?: string;
  childSchool?: string;
  livingArea?: string;
  englishLevel?: string;
  selectedAreas?: string[];
  selectedPathways?: string[];
  generalAvailability?: string[];
  selectedTrialSlots?: string[];
  goal?: string;
  submittedAt?: string;
}

const DAY_TO_EN: Array<[RegExp, string]> = [
  [/Chủ Nhật|일요일|일\b|周日|日曜日|日(?=\s|\()/g, 'Sun'],
  [/Thứ 2|월요일|월\b|周一|月曜日|月(?=\s|\()/g, 'Mon'],
  [/Thứ 3|화요일|화\b|周二|火曜日|火(?=\s|\()/g, 'Tue'],
  [/Thứ 4|수요일|수\b|周三|水曜日|水(?=\s|\()/g, 'Wed'],
  [/Thứ 5|목요일|목\b|周四|木曜日|木(?=\s|\()/g, 'Thu'],
  [/Thứ 6|금요일|금\b|周五|金曜日|金(?=\s|\()/g, 'Fri'],
  [/Thứ 7|토요일|토\b|周六|土曜日|土(?=\s|\()/g, 'Sat'],
];

const PERIOD_TO_EN: Array<[RegExp, string]> = [
  [/Sáng|오전|上午|午前/g, 'Morning'],
  [/Chiều|오후|下午|午後/g, 'Afternoon'],
  [/Tối|저녁|晚上|夜間/g, 'Evening'],
];

export function translateGenderToEnglish(raw?: string): string {
  const value = (raw ?? '').trim();
  if (!value) return 'Not specified';
  const low = value.toLowerCase();
  if (
    low.includes('trai') ||
    low === 'boy' ||
    value.includes('남아') ||
    value.includes('男孩') ||
    value.includes('男の子')
  ) {
    return 'Boy';
  }
  if (
    low.includes('gái') ||
    low === 'girl' ||
    value.includes('여아') ||
    value.includes('女孩') ||
    value.includes('女の子')
  ) {
    return 'Girl';
  }
  return value;
}

export function translateEnglishLevelToEnglish(raw?: string): string {
  const value = (raw ?? '').trim();
  if (!value) return 'Not specified';
  const locales: LangCode[] = ['vi', 'en', 'ko', 'zh', 'ja'];
  const enLevels = TOWN_TRANSLATIONS.en.receptionist.englishLevels;
  for (const loc of locales) {
    const idx = TOWN_TRANSLATIONS[loc].receptionist.englishLevels.findIndex(
      (lvl) => lvl.toLowerCase() === value.toLowerCase()
    );
    if (idx !== -1 && enLevels[idx]) {
      return enLevels[idx];
    }
  }
  return value;
}

const LEGACY_AREA_TO_EN: Record<string, string> = {
  'quận 9': 'District 9',
  'quận 2': 'District 2',
  'quận 7': 'District 7',
  'thủ đức': 'Thu Duc',
  'biên hòa': 'Bien Hoa',
  'học online': 'Online',
};

export function translateAreasToEnglish(areas: string[] = []): string[] {
  const enAreas = TOWN_TRANSLATIONS.en.receptionist.areaOptions;
  const locales: LangCode[] = ['vi', 'en', 'ko', 'zh', 'ja'];
  return areas.map((area) => {
    const low = area.toLowerCase();
    for (const loc of locales) {
      const idx = TOWN_TRANSLATIONS[loc].receptionist.areaOptions.findIndex(
        (item) => item.toLowerCase() === low
      );
      if (idx !== -1 && enAreas[idx]) {
        return enAreas[idx];
      }
    }
    return LEGACY_AREA_TO_EN[low] ?? area;
  });
}

export function translatePathwaysToEnglish(pathways: string[] = []): string[] {
  const enPlans = TOWN_TRANSLATIONS.en.school.plans;
  const locales: LangCode[] = ['vi', 'en', 'ko', 'zh', 'ja'];
  return pathways.map((pathway) => {
    for (const loc of locales) {
      const matched = TOWN_TRANSLATIONS[loc].school.plans.find(
        (p) => pathway.includes(p.title) || pathway.toLowerCase() === p.id.toLowerCase()
      );
      if (matched) {
        const enPlan = enPlans.find((ep) => ep.id === matched.id);
        if (enPlan) return `${enPlan.title} (${enPlan.age})`;
      }
    }
    return pathway;
  });
}

export function translateScheduleLabelToEnglish(label: string): string {
  let out = label.trim();
  for (const [pattern, replacement] of DAY_TO_EN) {
    out = out.replace(pattern, replacement);
  }
  for (const [pattern, replacement] of PERIOD_TO_EN) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function buildEnglishTeacherRegistrationEmail(
  data: TranslatableRegistrationData,
  translatedFreeText?: { goal?: string; school?: string; nationality?: string }
): { subject: string; body: string } {
  const lang = data.lang ?? 'vi';
  const genderEn = translateGenderToEnglish(data.childGender);
  const levelEn = translateEnglishLevelToEnglish(data.englishLevel);
  const areasEn = translateAreasToEnglish(data.selectedAreas ?? []);
  const pathwaysEn = translatePathwaysToEnglish(data.selectedPathways ?? []);
  const availabilityEn = (data.generalAvailability ?? []).map(translateScheduleLabelToEnglish);
  const slotsEn = (data.selectedTrialSlots ?? []).map(translateScheduleLabelToEnglish);

  const nationalityText =
    translatedFreeText?.nationality?.trim() || data.childNationality?.trim() || 'Not specified';
  const schoolText =
    translatedFreeText?.school?.trim() || data.childSchool?.trim() || 'Not specified';
  const goalText = translatedFreeText?.goal?.trim() || data.goal?.trim() || 'None';

  const childDisplay = data.childName?.trim() || 'Not specified';
  const lines = [
    `[Auto-translated to English from ${lang.toUpperCase()} registration]`,
    `Receipt ID: ${data.receiptId || 'NEW'}`,
    `Parent Full Name: ${data.parentName.trim()}`,
    `Parent Email: ${data.parentEmail?.trim() || 'Not provided'}`,
    `Parent Contact (Phone / Zalo / KakaoTalk): ${data.parentContact.trim()}`,
    `Child's Name: ${childDisplay}`,
    `Gender: ${genderEn}`,
    `Birth Year: ${data.childBirthYear?.trim() || '—'}`,
    `Nationality: ${nationalityText}`,
    `Current School: ${schoolText}`,
    `Current Living / Study Area: ${data.livingArea?.trim() || 'Not specified'}`,
    `Current English Level: ${levelEn}`,
    `Format & Areas: ${areasEn.length > 0 ? areasEn.join(', ') : 'Not specified'}`,
    `Desired Pathways: ${pathwaysEn.length > 0 ? pathwaysEn.join(' | ') : 'Not specified'}`,
    `General Availability: ${availabilityEn.length > 0 ? availabilityEn.join(', ') : 'Flexible'}`,
    `Selected Trial Slots (Pending Confirmation): ${slotsEn.length > 0 ? slotsEn.join(' | ') : 'No specific slot selected'}`,
    `Notes / Goals: ${goalText}`,
  ];

  if (lang !== 'en' && data.goal?.trim() && translatedFreeText?.goal && translatedFreeText.goal !== data.goal.trim()) {
    lines.push(`Original Note (${lang.toUpperCase()}): ${data.goal.trim()}`);
  }

  return {
    subject: `[Kayla Phonics] New Trial Registration - ${data.parentName.trim()} (${childDisplay})`,
    body: lines.join('\n'),
  };
}

export function buildParentConfirmationEmail(params: {
  lang: LangCode;
  parentName: string;
  childName: string;
  locationLabel: string;
  slots: string[];
  phase: 'pending' | 'confirmed' | 'declined';
  receiptId: string;
}): { subject: string; body: string } {
  const { lang, parentName, childName, locationLabel, slots, phase, receiptId } = params;
  const slotsText = slots.length > 0 ? slots.join(' | ') : 'Flexible';

  if (phase === 'confirmed') {
    switch (lang) {
      case 'en':
        return {
          subject: `[Kayla Phonics] Trial Confirmed! (${slotsText})`,
          body: `Dear ${parentName},\n\nGreat news! Kayla has confirmed ${childName}'s 1:1 Trial session.\n- Receipt ID: ${receiptId}\n- Time: ${slotsText}\n- Location / Format: ${locationLabel}\n\nWe look forward to welcoming ${childName}! Feel free to reply to this email or message us via Zalo (button below) / KakaoTalk (kaylakayla).\n\nWarmly,\nKayla Phonics`,
        };
      case 'ko':
        return {
          subject: `[Kayla Phonics] 체험 수업 확정 안내 (${slotsText})`,
          body: `안녕하세요 ${parentName} 어머님/아버님,\n\n${childName} 학생의 1:1 체험 수업 일정이 확정되었습니다.\n- 접수 번호: ${receiptId}\n- 수업 시간: ${slotsText}\n- 장소 / 형태: ${locationLabel}\n\n문의 사항이 있으시면 이메일 또는 Zalo(하단 링크) / KakaoTalk(kaylakayla)으로 편하게 연락해 주세요.\n\n감사합니다.\nKayla Phonics 드림`,
        };
      case 'zh':
        return {
          subject: `[Kayla Phonics] 试听课已确认！（${slotsText}）`,
          body: `尊敬的 ${parentName} 家长您好：\n\nKayla 老师已确认 ${childName} 的 1对1 试听课时间：\n- 预约编号：${receiptId}\n- 试听时间：${slotsText}\n- 地点 / 形式：${locationLabel}\n\n期待与宝贝见面！如有需要请回复此邮件或通过 Zalo（下方链接）/ KakaoTalk (kaylakayla) 联系。\n\nKayla Phonics 敬上`,
        };
      case 'ja':
        return {
          subject: `[Kayla Phonics] 体験レッスン確定のお知らせ (${slotsText})`,
          body: `${parentName} 様\n\n${childName} さまの1対1体験レッスンが確定いたしました。\n- 受付番号：${receiptId}\n- 日時：${slotsText}\n- 場所・形式：${locationLabel}\n\nご質問がございましたら、メールまたは Zalo（下記リンク）/ KakaoTalk (kaylakayla) までお気軽にご連絡ください。\n\nKayla Phonics`,
        };
      default:
        return {
          subject: `[Kayla Phonics] Xác nhận lịch học thử thành công! (${slotsText})`,
          body: `Chào anh/chị ${parentName},\n\nCô Kayla đã xác nhận lịch học thử 1:1 cho bé ${childName}:\n- Mã phiếu: ${receiptId}\n- Thời gian: ${slotsText}\n- Địa điểm / Hình thức: ${locationLabel}\n\nRất mong được đón bé! Nếu cần hỗ trợ thêm, ba mẹ có thể trả lời email này hoặc nhắn Zalo (nút bên dưới) / KakaoTalk (kaylakayla).\n\nThân mến,\nKayla Phonics`,
        };
    }
  }

  if (phase === 'declined') {
    return {
      subject: `[Kayla Phonics] Schedule Update (${receiptId})`,
      body: `Dear ${parentName},\n\nThe requested time slot (${slotsText}) for ${childName} is no longer available. Kayla will contact you shortly via ${locationLabel || 'Zalo/Gmail/KakaoTalk'} to arrange another open trial slot.\n\nWarmly,\nKayla Phonics`,
    };
  }

  // Pending initial receipt email to parent
  switch (lang) {
    case 'en':
      return {
        subject: `[Kayla Phonics] Registration Received · Pending Confirmation (${receiptId})`,
        body: `Dear ${parentName},\n\nThank you for registering ${childName} at Kayla Phonics!\n- Receipt ID: ${receiptId}\n- Requested Trial Slot (Pending): ${slotsText}\n- Format / Area: ${locationLabel}\n\nYour full registration has been sent directly to Kayla's email (nnpthu.contact@gmail.com) and Kayla will reach out to you soon.\n\nFastest reply: For quicker updates and earlier schedule confirmation, please message Kayla on KakaoTalk (ID: kaylakayla).\n\nWarmly,\nKayla Phonics`,
      };
    case 'ko':
      return {
        subject: `[Kayla Phonics] 체험 신청 접수 완료 · 확인 대기 (${receiptId})`,
        body: `안녕하세요 ${parentName} 어머님/아버님,\n\n${childName} 학생의 체험 수업 신청이 접수되었습니다.\n- 접수 번호: ${receiptId}\n- 신청 시간 (Pending): ${slotsText}\n- 희망 지역 / 형태: ${locationLabel}\n\n신청서 전체 내용이 선생님 이메일(nnpthu.contact@gmail.com)로 자동 전달되었으며, 확인 후 직접 연락드리겠습니다.\n\n가장 빠른 상담 안내: 더 빠르게 일정을 조율하고 확정하시려면 KakaoTalk (ID: kaylakayla)으로 편하게 메시지 남겨 주세요!\n\n감사합니다.\nKayla Phonics 드림`,
      };
    case 'zh':
      return {
        subject: `[Kayla Phonics] 已收到预约登记 · 待老师确认（${receiptId}）`,
        body: `尊敬的 ${parentName} 家长您好：\n\n我们已收到 ${childName} 的试听预约登记：\n- 预约编号：${receiptId}\n- 试听时段（Pending 待确认）：${slotsText}\n- 上课形式 / 区域：${locationLabel}\n\n完整登记表已自动发送至 Kayla 老师邮箱（nnpthu.contact@gmail.com），老师会主动与您联系。\n\n更快确认课表：建议直接通过 KakaoTalk（ID: kaylakayla）联系老师，沟通更快、更容易提前锁定时间。\n\nKayla Phonics 敬上`,
      };
    case 'ja':
      return {
        subject: `[Kayla Phonics] 体験お申込み受付・確認待ち (${receiptId})`,
        body: `${parentName} 様\n\n${childName} さまの体験レッスンのお申込みを受け付けました。\n- 受付番号：${receiptId}\n- ご希望枠（Pending）：${slotsText}\n- 受講形式・エリア：${locationLabel}\n\nお申込み内容は Kayla 先生のメール（nnpthu.contact@gmail.com）へ自動送信され、先生から改めてご連絡いたします。\n\nお急ぎの方へ：よりスムーズに日程を確定できるよう、KakaoTalk（ID: kaylakayla）からのご連絡をおすすめしております。\n\nKayla Phonics`,
      };
      default:
      return {
        subject: `[Kayla Phonics] Đã tiếp nhận đăng ký học thử · Chờ xác nhận (${receiptId})`,
        body: `Chào anh/chị ${parentName},\n\nKayla Phonics đã nhận được phiếu đăng ký học thử cho bé ${childName}:\n- Mã phiếu: ${receiptId}\n- Khung giờ đã chọn (Pending): ${slotsText}\n- Khu vực / Hình thức: ${locationLabel}\n\nToàn bộ thông tin đăng ký đã được tự động gửi về email của cô Kayla (nnpthu.contact@gmail.com) và cô sẽ chủ động liên hệ lại với ba mẹ.\n\nTrao đổi nhanh nhất: Ba mẹ hãy nhắn cô qua KakaoTalk (ID: kaylakayla) để được phản hồi nhanh hơn và chốt lịch học sớm hơn nhé!\n\nThân mến,\nKayla Phonics`,
      };
  }
}

export function escapeHtml(raw?: string | number | null): string {
  const s = String(raw ?? '');
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeHttpUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface EmailConfirmLinkItem {
  readableSlot: string;
  locationLabel: string;
  confirmUrl: string;
  declineUrl: string;
}

export function buildEnglishTeacherRegistrationEmailHtml(
  data: TranslatableRegistrationData,
  translatedFreeText?: { goal?: string; school?: string; nationality?: string },
  confirmLinks: EmailConfirmLinkItem[] = []
): string {
  const lang = data.lang ?? 'vi';
  const genderEn = translateGenderToEnglish(data.childGender);
  const levelEn = translateEnglishLevelToEnglish(data.englishLevel);
  const areasEn = translateAreasToEnglish(data.selectedAreas ?? []);
  const pathwaysEn = translatePathwaysToEnglish(data.selectedPathways ?? []);
  const availabilityEn = (data.generalAvailability ?? []).map(translateScheduleLabelToEnglish);
  const slotsEn = (data.selectedTrialSlots ?? []).map(translateScheduleLabelToEnglish);

  const nationalityText =
    translatedFreeText?.nationality?.trim() || data.childNationality?.trim() || 'Not specified';
  const schoolText =
    translatedFreeText?.school?.trim() || data.childSchool?.trim() || 'Not specified';
  const goalText = translatedFreeText?.goal?.trim() || data.goal?.trim() || 'None';
  const childDisplay = data.childName?.trim() || 'Not specified';
  const receiptId = data.receiptId || 'NEW';

  const row = (label: string, valueHtml: string, highlight = false) => `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #EAE1CF;font-size:12px;font-weight:700;color:#5D6E58;width:36%;vertical-align:top;background:${highlight ? '#F1F8EE' : '#FFFCF5'};">${escapeHtml(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #EAE1CF;font-size:13px;color:#2E3A2B;vertical-align:top;background:${highlight ? '#F1F8EE' : '#FFFFFF'};line-height:1.5;">${valueHtml}</td>
    </tr>`;

  const pathwaysHtml =
    pathwaysEn.length > 0
      ? pathwaysEn
          .map(
            (p) =>
              `<span style="display:inline-block;margin:2px 4px 2px 0;padding:3px 8px;border-radius:8px;background:#FDF2EF;border:1px solid #EBC0B5;color:#8F3D30;font-size:12px;font-weight:600;">${escapeHtml(p)}</span>`
          )
          .join('')
      : '<span style="color:#7A8776;">Not specified</span>';

  const areasHtml =
    areasEn.length > 0
      ? areasEn
          .map(
            (a) =>
              `<span style="display:inline-block;margin:2px 4px 2px 0;padding:3px 8px;border-radius:8px;background:#EFF7EC;border:1px solid #C5DFBE;color:#2F592C;font-size:12px;font-weight:600;">${escapeHtml(a)}</span>`
          )
          .join('')
      : '<span style="color:#7A8776;">Not specified</span>';

  const slotsHtml =
    slotsEn.length > 0
      ? `<strong style="color:#065F46;">${escapeHtml(slotsEn.join(' | '))}</strong>`
      : '<span style="color:#7A8776;">No specific slot selected</span>';

  const originalNoteRow =
    lang !== 'en' &&
    data.goal?.trim() &&
    translatedFreeText?.goal &&
    translatedFreeText.goal !== data.goal.trim()
      ? row(`Original Note (${lang.toUpperCase()})`, escapeHtml(data.goal.trim()))
      : '';

  const safeLinks = confirmLinks.filter(
    (b) => isSafeHttpUrl(b.confirmUrl) && isSafeHttpUrl(b.declineUrl)
  );
  const actionsBlock =
    safeLinks.length > 0
      ? `
        <div style="margin-top:20px;padding:16px;border-radius:14px;background:#FFF9E8;border:1px solid #E9D294;">
          <div style="font-size:13px;font-weight:800;color:#6E4B0C;margin-bottom:10px;">
            Quick Calendar Actions (Pending &rarr; Confirmed Trial)
          </div>
          ${safeLinks
            .map(
              (b) => `
              <div style="margin-bottom:10px;padding:10px 12px;border-radius:10px;background:#FFFFFF;border:1px solid #EFE4C4;">
                <div style="font-size:12.5px;font-weight:700;color:#2E3A2B;margin-bottom:8px;">
                  ${escapeHtml(b.readableSlot)} <span style="color:#6E7D6A;font-weight:500;">(${escapeHtml(b.locationLabel)})</span>
                </div>
                <a href="${escapeHtml(b.confirmUrl)}" style="display:inline-block;padding:8px 14px;margin-right:8px;border-radius:8px;background:#4E7B48;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:700;">Confirm Trial</a>
                <a href="${escapeHtml(b.declineUrl)}" style="display:inline-block;padding:8px 14px;border-radius:8px;background:#FCECE8;color:#9B3B2E;border:1px solid #E5B4AA;text-decoration:none;font-size:12px;font-weight:700;">Cancel Slot</a>
              </div>`
            )
            .join('')}
        </div>`
      : '';

  const submittedStamp = data.submittedAt
    ? escapeHtml(data.submittedAt.replace('T', ' ').slice(0, 16) + ' UTC')
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#F4EFE4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2E3A2B;">
  <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:2px solid #DFD2B8;box-shadow:0 8px 24px rgba(62,76,59,0.08);">
    <div style="background:repeating-linear-gradient(-45deg,#E8B54A,#E8B54A 12px,#F4C968 12px,#F4C968 24px);height:10px;"></div>
    <div style="background:#FAF4E6;padding:22px 26px;border-bottom:1px solid #E5D9C1;">
      <table role="presentation" style="width:100%;border-collapse:collapse;">
        <tr>
          <td>
            <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#B45747;">Kayla Phonics · Welcome Pavilion</div>
            <h1 style="margin:6px 0 4px;font-size:22px;color:#2C3E2A;font-weight:800;">New Trial Registration</h1>
            <div style="font-size:12.5px;color:#5D6E58;">Auto-translated to English from <strong>${escapeHtml(lang.toUpperCase())}</strong> form${submittedStamp ? ` · ${submittedStamp}` : ''}</div>
          </td>
          <td style="text-align:right;vertical-align:top;">
            <span style="display:inline-block;padding:6px 12px;border-radius:10px;background:#4E7B48;color:#FFFFFF;font-size:11.5px;font-weight:800;font-family:monospace;">${escapeHtml(receiptId)}</span>
          </td>
        </tr>
      </table>
    </div>
    <div style="padding:22px 26px;">
      <table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #EAE1CF;border-radius:12px;overflow:hidden;">
        ${row('Parent Full Name', `<strong>${escapeHtml(data.parentName.trim())}</strong>`)}
        ${row('Parent Email', data.parentEmail?.trim() ? `<a href="mailto:${escapeHtml(data.parentEmail.trim())}" style="color:#2F7D96;text-decoration:none;font-weight:600;">${escapeHtml(data.parentEmail.trim())}</a>` : '<span style="color:#7A8776;">Not provided</span>')}
        ${row('Contact (Phone / Zalo / Kakao)', `<strong>${escapeHtml(data.parentContact.trim())}</strong>`)}
        ${row("Child's Name", `<strong>${escapeHtml(childDisplay)}</strong>`)}
        ${row('Gender / Birth Year / Nationality', `${escapeHtml(genderEn)} · ${escapeHtml(data.childBirthYear?.trim() || '—')} · ${escapeHtml(nationalityText)}`)}
        ${row('Current School', escapeHtml(schoolText))}
        ${row('Current Living / Study Area', escapeHtml(data.livingArea?.trim() || 'Not specified'))}
        ${row('Current English Level', escapeHtml(levelEn))}
        ${row('Format & Preferred Areas', areasHtml)}
        ${row('Desired Pathways', pathwaysHtml)}
        ${row('General Availability', escapeHtml(availabilityEn.length > 0 ? availabilityEn.join(', ') : 'Flexible'))}
        ${row('Requested Trial Slots', slotsHtml, true)}
        ${row('Notes / Learning Goals', escapeHtml(goalText))}
        ${originalNoteRow}
      </table>
      ${actionsBlock}
      <div style="margin-top:20px;padding:12px 14px;border-radius:12px;background:#FFFBE0;border:1px solid #E5C935;font-size:12px;color:#4A3B00;line-height:1.5;">
        <strong>Reminder:</strong> Parents are encouraged to message <strong>KakaoTalk (ID: kaylakayla)</strong> for faster follow-up and earlier scheduling.
      </div>
    </div>
    <div style="padding:14px 26px;background:#FAF4E6;border-top:1px solid #E5D9C1;font-size:11.5px;color:#6E7D6A;text-align:center;">
      Sent automatically from <strong>Kayla Phonics · English Learning Town</strong>
    </div>
  </div>
</body>
</html>`;
}

export function buildParentConfirmationEmailHtml(params: {
  lang: LangCode;
  parentName: string;
  childName: string;
  locationLabel: string;
  slots: string[];
  phase: 'pending' | 'confirmed' | 'declined';
  receiptId: string;
}): string {
  const plain = buildParentConfirmationEmail(params);
  const badgeColor =
    params.phase === 'confirmed'
      ? '#4E7B48'
      : params.phase === 'declined'
        ? '#B45747'
        : '#D4912A';
  const badgeLabel =
    params.phase === 'confirmed'
      ? 'CONFIRMED'
      : params.phase === 'declined'
        ? 'SCHEDULE UPDATE'
        : 'PENDING CONFIRMATION';
  const slotsText = params.slots.length > 0 ? params.slots.join(' | ') : 'Flexible';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(params.lang)}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#F4EFE4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2E3A2B;">
  <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:2px solid #DFD2B8;">
    <div style="background:repeating-linear-gradient(-45deg,#5B8759,#5B8759 12px,#75A172 12px,#75A172 24px);height:8px;"></div>
    <div style="background:#FAF4E6;padding:20px 24px;border-bottom:1px solid #E5D9C1;">
      <span style="display:inline-block;padding:4px 10px;border-radius:8px;background:${badgeColor};color:#FFFFFF;font-size:10.5px;font-weight:800;letter-spacing:0.08em;">${badgeLabel}</span>
      <h2 style="margin:10px 0 4px;font-size:19px;color:#2C3E2A;">${escapeHtml(plain.subject.replace(/^\[Kayla Phonics\]\s*/, ''))}</h2>
      <div style="font-size:12px;color:#667661;">Receipt ID: <strong style="font-family:monospace;">${escapeHtml(params.receiptId)}</strong></div>
    </div>
    <div style="padding:22px 24px;font-size:13.5px;line-height:1.65;color:#2E3A2B;">
      <div style="white-space:pre-line;">${escapeHtml(plain.body)}</div>
      <div style="margin-top:18px;padding:12px 14px;border-radius:12px;background:#F6FAF3;border:1px solid #CFE1CA;font-size:12.5px;">
        <div><strong>Student:</strong> ${escapeHtml(params.childName)}</div>
        <div><strong>Slot:</strong> ${escapeHtml(slotsText)}</div>
        <div><strong>Area / Format:</strong> ${escapeHtml(params.locationLabel)}</div>
      </div>
      <div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:#F0F9FF;border:1px solid #93C5FD;font-size:12.5px;color:#1E3A5F;">
        <strong>KakaoTalk:</strong> <span style="font-family:monospace;font-weight:800;">kaylakayla</span> · <strong>Email:</strong> nnpthu.contact@gmail.com · <strong>Zalo:</strong> <a href="https://zalo.me/84777219727" style="color:#0068FF;font-weight:700;text-decoration:none;">Open Zalo</a>
      </div>
    </div>
    <div style="padding:12px 24px;background:#FAF4E6;border-top:1px solid #E5D9C1;font-size:11.5px;color:#6E7D6A;text-align:center;">
      Warmly, <strong>Kayla Phonics</strong>
    </div>
  </div>
</body>
</html>`;
}
