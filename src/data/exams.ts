export interface AssetSpec {
  width: number;
  height: number;
  physicalLabel: string;
  minKB: number;
  maxKB: number;
  dpi?: number;
  format: 'JPG';
  note: string;
}

export interface ExamVariant {
  id: string;
  label: string;
  description: string;
  photoOverride?: Partial<AssetSpec>;
  signatureOverride?: Partial<AssetSpec>;
}

export interface ExamFaq {
  question: string;
  answer: string;
}

export interface ExamPreset {
  id: string;
  slug: string;
  shortName: string;
  name: string;
  fullName: string;
  category: string;
  portalName: string;
  searchKeywords: string[];
  photo: AssetSpec;
  signature: AssetSpec;
  dopRecommended?: boolean;
  variants?: ExamVariant[];
  seoTitle: string;
  seoDescription: string;
  guideHeading: string;
  guideParagraphs: string[];
  stepByStep: string[];
  faqs: ExamFaq[];
}

export const EXAM_PRESETS: ExamPreset[] = [
  {
    id: 'ssc',
    slug: 'ssc',
    shortName: 'SSC',
    name: 'SSC (CGL, CHSL, GD)',
    fullName: 'Staff Selection Commission (CGL, CHSL, MTS, GD Constable, CPO)',
    category: 'Central Government',
    portalName: 'SSC Portal',
    searchKeywords: ['ssc', 'cgl', 'chsl', 'gd', 'mts', 'cpo', 'stenographer', 'je', 'staff selection'],
    photo: {
      width: 275,
      height: 354,
      physicalLabel: '3.5 cm × 4.5 cm',
      minKB: 20,
      maxKB: 50,
      dpi: 200,
      format: 'JPG',
      note: 'Plain light background, without cap or spectacles. Face must cover 70–80% of the frame.',
    },
    signature: {
      width: 315,
      height: 157,
      physicalLabel: '4.0 cm × 2.0 cm',
      minKB: 10,
      maxKB: 20,
      dpi: 200,
      format: 'JPG',
      note: 'Black or blue ink on plain white paper. Horizontal signature without box borders.',
    },
    dopRecommended: true,
    seoTitle: 'SSC Photo & Signature Resizer Online (20KB–50KB) - ExamPhotoKit',
    seoDescription:
      'Resize passport photo (3.5×4.5 cm, 20–50 KB) and signature (4×2 cm, 10–20 KB) for SSC CGL, CHSL, MTS, and GD forms online. 100% private in-browser tool.',
    guideHeading: 'Complete SSC Photo & Signature Resizing Guide (CGL, CHSL, GD & MTS)',
    guideParagraphs: [
      'The Staff Selection Commission (SSC) enforces strict automated validation on the ssc.gov.in application portal. Thousands of applications for SSC CGL, CHSL, MTS, and GD Constable are rejected every year due to blurred signatures, incorrect aspect ratios, or photographs falling even 1 KB outside the prescribed file-size window. Using the exact 3.5 cm × 4.5 cm (275 × 354 pixels at 200 DPI) frame ensures your facial proportions remain sharp and completely unstretched.',
      'For the SSC signature upload, the portal requires a wider 4.0 cm × 2.0 cm (315 × 157 pixels) horizontal JPEG strictly between 10 KB and 20 KB. Because many smartphone cameras capture signatures at 2 MB to 4 MB on dimly lit paper, standard online compressors often degrade the ink into unreadable grey smudges. ExamPhotoKit performs local aspect-locked cropping and binary-search JPEG compression right inside your browser, keeping your pen strokes crisp while landing accurately between 10 KB and 20 KB.',
      'To maintain maximum facial clarity at 20–50 KB, stand facing natural daylight in front of a plain white or light-grey wall, avoid eyeglasses that cause glare, and keep both ears clearly visible. If your specific SSC regional notice or departmental form requires a printed Name and Date of Photo (DOP) strip at the bottom, toggle the built-in Name & Date stamp before downloading—your final image stays locked to 275 × 354 px without hiding your chin or shoulders.',
    ],
    stepByStep: [
      'Upload your recent front-facing passport photograph and white-paper signature into the two workspace panels above.',
      'Drag and zoom inside the locked 3.5:4.5 crop box so your head and shoulders sit centered without any face stretching.',
      'If required by your notification, enable the Name & Date on Photo (DOP) toggle and enter your name and date.',
      'For the signature, rotate if sideways and optionally switch on Clean White Paper to brighten dim phone scans.',
      'Verify the green Ready for SSC Portal badge showing exact dimensions and KB size, then click Download JPG.',
    ],
    faqs: [
      {
        question: 'Why does the SSC portal say my photo size is less than 20 KB?',
        answer:
          'Simple studio portraits at 275 × 354 pixels often compress down to 12–16 KB at normal JPEG settings. ExamPhotoKit automatically ensures the exported JPEG lands strictly between 20 KB and 50 KB so the SSC uploader never rejects it for being too small.',
      },
      {
        question: 'Is Date of Photo (DOP) mandatory on SSC photographs?',
        answer:
          'Recent SSC central notifications do not mandate a printed date on the photo, provided the photo was taken within the last three months. However, if a specific selection-post or departmental notice requests a date, you can enable our optional Name & Date stamp toggle in one click.',
      },
      {
        question: 'Why was my SSC signature rejected as blurred or miniature?',
        answer:
          'Signatures scanned with excessive white margins around them become tiny once scaled to 315 × 157 px. Zoom in cleanly inside our horizontal signature frame so your ink fills 70–80% of the box width, and keep it in black ink on unruled white paper.',
      },
      {
        question: 'Are my SSC photo and signature uploaded to any external server?',
        answer:
          'No. All cropping, resizing, white-paper cleanup, and KB compression run 100% locally in your browser using HTML5 Canvas. Your personal files never leave your phone or computer.',
      },
    ],
  },
  {
    id: 'upsc',
    slug: 'upsc',
    shortName: 'UPSC',
    name: 'UPSC (IAS, NDA, CDS)',
    fullName: 'Union Public Service Commission (CSE IAS, NDA, CDS, CAPF, IES)',
    category: 'Civil Services & Defence',
    portalName: 'UPSC OTR Portal',
    searchKeywords: ['upsc', 'ias', 'ips', 'cse', 'nda', 'cds', 'capf', 'otr', 'civil services'],
    photo: {
      width: 400,
      height: 400,
      physicalLabel: '350×350 to 550×550 px',
      minKB: 20,
      maxKB: 300,
      dpi: 200,
      format: 'JPG',
      note: 'Square 1:1 pixel ratio between 350×350 and 550×550 px. Name & Date of Photo is mandatory on recent UPSC CSE/NDA forms.',
    },
    signature: {
      width: 400,
      height: 400,
      physicalLabel: '350×350 to 550×550 px',
      minKB: 20,
      maxKB: 300,
      dpi: 200,
      format: 'JPG',
      note: 'Must be between 350×350 and 550×550 pixels in JPG format, 20 KB to 300 KB. Use Fit with White Background to avoid cutting signature edges.',
    },
    dopRecommended: true,
    variants: [
      {
        id: 'upsc-400',
        label: '400 × 400 px (Recommended)',
        description: 'Ideal balanced default accepted by UPSC OTR, CSE, NDA & CDS',
        photoOverride: { width: 400, height: 400 },
        signatureOverride: { width: 400, height: 400 },
      },
      {
        id: 'upsc-350',
        label: '350 × 350 px (Minimum)',
        description: 'Minimum accepted square dimensions for UPSC portal',
        photoOverride: { width: 350, height: 350 },
        signatureOverride: { width: 350, height: 350 },
      },
      {
        id: 'upsc-500',
        label: '500 × 500 px (High Clarity)',
        description: 'Sharper detail for Name & Date strip within 300 KB limit',
        photoOverride: { width: 500, height: 500 },
        signatureOverride: { width: 500, height: 500 },
      },
      {
        id: 'upsc-550',
        label: '550 × 550 px (Maximum)',
        description: 'Maximum pixel ceiling permitted by UPSC OTR validation',
        photoOverride: { width: 550, height: 550 },
        signatureOverride: { width: 550, height: 550 },
      },
    ],
    seoTitle: 'UPSC Photo & Signature Resizer Online (350×350 to 550×550 px) - ExamPhotoKit',
    seoDescription:
      'Resize UPSC IAS, NDA, and CDS photo & signature to exact 400×400 px (350–550 px range), 20KB–300KB with mandatory Name & Date stamp. Free local tool.',
    guideHeading: 'Official UPSC Photo & Signature Specifications (IAS, NDA, CDS & OTR)',
    guideParagraphs: [
      'The Union Public Service Commission (UPSC) One Time Registration (OTR) and examination portals require both the candidate photograph and scanned signature to fall strictly between 350 × 350 pixels and 550 × 550 pixels in width and height, with a file size between 20 KB and 300 KB. Unlike traditional rectangular passport prints, UPSC requires a square pixel boundary, and standard rectangular mobile images often trigger an immediate "Invalid Pixel Dimensions" rejection.',
      'UPSC notifications also emphasize that the candidate’s face should occupy roughly three-fourths of the photographic space and clearly display the Candidate Name and Date on which the photograph was taken (not older than 10 days before the application cycle starts). ExamPhotoKit includes a dedicated Name & Date of Photo (DOP) strip generator that places a crisp white footer with legible black text cleanly beneath your portrait without overlapping your face.',
      'For the UPSC signature, fitting a wide handwritten signature into a 400 × 400 px square without squeezing it is a common headache. Simply switch on our "Fit with White Background" toggle in the Signature panel—it automatically places your full horizontal signature inside a clean white 400 × 400 px canvas with zero distortion and compresses it reliably between 20 KB and 300 KB.',
    ],
    stepByStep: [
      'Select your preferred UPSC pixel preset (default 400 × 400 px is safely in the middle of the 350–550 px window).',
      'Upload your passport photograph and center your face inside the square frame so head and shoulders fill 75% of the area.',
      'Switch on Add Name & Date on Photo (DOP) and enter your full name as per your matriculation certificate plus the photo date.',
      'Upload your black-ink signature, enable Fit with White Background to keep proportions natural inside 400 × 400 px, and adjust zoom.',
      'Confirm the green Ready for UPSC OTR Portal status badge and download both JPG files directly to your device.',
    ],
    faqs: [
      {
        question: 'How do I fix the UPSC "Image width and height must be between 350 and 550 pixels" error?',
        answer:
          'UPSC strictly checks both width and height independently. Selecting our UPSC preset locks output to 400 × 400 px (or your choice of 350, 500, or 550 px), guaranteeing immediate acceptance on upsconline.nic.in.',
      },
      {
        question: 'My signature looks squished inside the UPSC 400 × 400 px square. What should I do?',
        answer:
          'Toggle "Fit with White Background" ON in the Signature resizer panel. This preserves the natural horizontal shape of your signature while padding the top and bottom with pure white to meet UPSC’s 400 × 400 px requirement.',
      },
      {
        question: 'Should the Name and Date on a UPSC photo be written by hand or printed digitally?',
        answer:
          'UPSC accepts cleanly printed digital text on a white strip at the bottom of the photograph. Our Name & Date stamp renders crisp high-contrast black text on pure white so it stays clearly readable on admit cards.',
      },
      {
        question: 'What is the ideal KB size for UPSC photo and signature uploads?',
        answer:
          'Any size between 20 KB and 300 KB is accepted. ExamPhotoKit automatically preserves the highest crisp JPEG quality inside that window (typically 45–160 KB) so your face and signature never look pixelated.',
      },
    ],
  },
  {
    id: 'ibps',
    slug: 'ibps',
    shortName: 'IBPS / SBI',
    name: 'IBPS / SBI Bank Exams',
    fullName: 'IBPS PO, Clerk, RRB, SO & SBI PO, Clerk, CBO Banking Exams',
    category: 'Banking & Insurance',
    portalName: 'IBPS / SBI Portal',
    searchKeywords: ['ibps', 'sbi', 'po', 'clerk', 'so', 'bank', 'rbi', 'lic', 'nabard', 'banking'],
    photo: {
      width: 200,
      height: 230,
      physicalLabel: '4.5 cm × 3.5 cm (200×230 px)',
      minKB: 20,
      maxKB: 50,
      dpi: 200,
      format: 'JPG',
      note: 'Preferred dimensions 200 × 230 pixels, 20 KB to 50 KB in JPG format against a light/white background.',
    },
    signature: {
      width: 140,
      height: 60,
      physicalLabel: '140 × 60 px',
      minKB: 10,
      maxKB: 20,
      dpi: 200,
      format: 'JPG',
      note: 'Black ink on white paper. Must NOT be in all capital letters. Exact 140 × 60 px, 10 KB to 20 KB.',
    },
    dopRecommended: false,
    seoTitle: 'IBPS & SBI Photo & Signature Resizer (200×230 px, 140×60 px) - ExamPhotoKit',
    seoDescription:
      'Resize passport photo to 200×230 px (20–50 KB) and signature to 140×60 px (10–20 KB) for IBPS PO, Clerk, RRB, and SBI Bank Exam portals instantly.',
    guideHeading: 'IBPS & SBI Bank Exam Photo & Signature Resize Guide (200×230 & 140×60 px)',
    guideParagraphs: [
      'Banking recruitment portals powered by IBPS—including IBPS PO, IBPS Clerk, IBPS RRB, SBI PO, SBI Clerk, RBI Assistant, and LIC AAO—share the exact same technical specifications for uploaded documents. Your colour passport photograph must be precisely 200 × 230 pixels with a file size strictly between 20 KB and 50 KB, while your scanned signature must measure 140 × 60 pixels between 10 KB and 20 KB.',
      'The most frequent hurdle banking aspirants encounter is the 140 × 60 px signature size rule. Because a 140 × 60 pixel JPEG contains very few pixels, ordinary image compressors often output a 3 KB to 7 KB file, which the IBPS portal immediately rejects for being below the 10 KB minimum. Conversely, uploading a high-resolution scan produces a file above 20 KB. ExamPhotoKit solves both ends automatically: its binary-search compression engine retains maximum stroke sharpness and accurately maintains the output between 10 KB and 20 KB.',
      'Remember IBPS’s strict content guidelines alongside the technical dimensions: sign with black ink on plain white paper in running handwriting (signatures in ALL CAPITAL LETTERS are rejected during document verification), ensure there is no red-eye or flash reflection on spectacles in your photo, and verify your face is clearly illuminated before exporting.',
    ],
    stepByStep: [
      'Keep the IBPS / SBI preset selected—it automatically locks Photo to 200 × 230 px (20–50 KB) and Signature to 140 × 60 px (10–20 KB).',
      'Drop your passport photo in the Photo panel and frame your face cleanly using the pan and zoom controls.',
      'Upload your black-ink running-hand signature into the Signature panel and enable Clean White Paper if scanned via smartphone camera.',
      'Wait a split second for the live binary-search engine to show the green Ready for IBPS / SBI Portal badge.',
      'Click Download Photo JPG and Download Signature JPG to save portal-ready files immediately.',
    ],
    faqs: [
      {
        question: 'Why does the IBPS portal reject my 140 × 60 px signature for being under 10 KB?',
        answer:
          'At 140 × 60 pixels, standard JPEG encoders compress a simple black-and-white signature down to 4–6 KB. ExamPhotoKit automatically ensures your 140 × 60 px JPEG lands strictly inside the 10 KB–20 KB window without blurring a single pixel.',
      },
      {
        question: 'Can I use the same resized photo and signature for SBI PO, SBI Clerk, and RBI?',
        answer:
          'Yes. SBI, IBPS PO/Clerk/RRB, LIC, and most Indian public-sector bank exams run on the IBPS application engine and use the identical 200 × 230 px (20–50 KB) photo and 140 × 60 px (10–20 KB) signature rules.',
      },
      {
        question: 'Will my signature be rejected if signed in blue ink or capital letters?',
        answer:
          'IBPS guidelines specifically instruct candidates to sign in running hand with black ink on white paper. Signatures written in all BLOCK/CAPITAL letters are not accepted.',
      },
      {
        question: 'My photo gets stretched when I resize it to 200 × 230 px in Paint. How does ExamPhotoKit avoid that?',
        answer:
          'Instead of squashing a rectangular image into 200 × 230 px, our cropper locks the exact 200:230 aspect ratio so your face keeps natural proportions, or lets you toggle Fit with White Background to preserve the full frame.',
      },
    ],
  },
  {
    id: 'rrb',
    slug: 'rrb',
    shortName: 'RRB',
    name: 'RRB (Railways NTPC, Group D)',
    fullName: 'Railway Recruitment Board (NTPC, Group D, ALP, Technician, JE, RPF)',
    category: 'Indian Railways',
    portalName: 'RRB Portal',
    searchKeywords: ['rrb', 'railway', 'railways', 'ntpc', 'group d', 'alp', 'rpf', 'technician', 'je'],
    photo: {
      width: 240,
      height: 320,
      physicalLabel: '35 mm × 45 mm (240×320 px)',
      minKB: 20,
      maxKB: 50,
      dpi: 200,
      format: 'JPG',
      note: '35mm × 45mm (240 × 320 px) colour passport photo on plain white background, 20 KB to 50 KB (JPG).',
    },
    signature: {
      width: 140,
      height: 60,
      physicalLabel: '140 × 60 px (50mm × 20mm)',
      minKB: 10,
      maxKB: 20,
      dpi: 200,
      format: 'JPG',
      note: 'Running-hand signature in black/blue ink on plain white paper, 140 × 60 px, 10 KB to 20 KB.',
    },
    dopRecommended: false,
    seoTitle: 'RRB Railway Photo & Signature Resizer (NTPC, Group D, ALP) - ExamPhotoKit',
    seoDescription:
      'Resize photo to 35×45 mm (240×320 px, 20–50 KB) and signature to 140×60 px (10–20 KB) for RRB NTPC, Group D, ALP, and RPF online forms.',
    guideHeading: 'RRB Railway Photo & Signature Formatting Guide (NTPC, Group D & ALP)',
    guideParagraphs: [
      'Indian Railways recruitment exams—including RRB NTPC, RRB Group D (Level 1), ALP, Technician, RRB JE, and RPF Constable/SI—apply strict automated quality checks during form submission. A significant number of railway applications have historically been rejected over non-white backgrounds, dark shadows behind the head, or invalid file dimensions outside the required 35 mm × 45 mm (240 × 320 px) photo specification.',
      'Your RRB photograph must be saved as a JPEG between 20 KB and 50 KB (some recent RRB notices allow up to 70 KB, meaning 20–50 KB satisfies every RRB portal safely) against a plain white background without dark glasses, caps, or filters. Your signature must be scanned in running handwriting (never block letters) and resized cleanly to 140 × 60 pixels strictly between 10 KB and 20 KB.',
      'With ExamPhotoKit, you can crop your portrait cleanly to the 3:4 (240 × 320 px) aspect ratio without distorting facial geometry, check your output instantly against the live Ready for RRB Portal indicator, and download crisp JPEG files processed entirely on your own device in milliseconds.',
    ],
    stepByStep: [
      'Choose the RRB (Railways NTPC, Group D) preset to configure 240 × 320 px (photo) and 140 × 60 px (signature) automatically.',
      'Upload a clear front-facing photo taken against a plain white background and position your face cleanly inside the guide.',
      'Upload your running-hand signature on unruled white paper; use Rotate 90° if your phone captured it vertically.',
      'Enable Clean White Paper on the signature panel to remove grey phone shadows without thinning the ink.',
      'Check the emerald verification badge showing exact px and KB, then download both JPG files for the RRB portal.',
    ],
    faqs: [
      {
        question: 'Does RRB strictly require a plain white background for the passport photo?',
        answer:
          'Yes. Recent RRB NTPC, ALP, and Group D notifications explicitly require a plain white background so automated biometric verification works accurately on exam day.',
      },
      {
        question: 'My RRB signature was taken on a mobile phone and looks dark grey. Can I fix it here?',
        answer:
          'Yes! Toggle the "Clean White Paper" option in the Signature panel to brighten dim paper backgrounds into pure white while keeping your black ink strokes dark and legible.',
      },
      {
        question: 'Can I upload a 240 × 320 px photo if my specific RRB notification says 35mm × 45mm?',
        answer:
          'Yes. 240 × 320 pixels at 200 DPI maps cleanly to the standard RRB 35 mm × 45 mm digital upload frame and lands cleanly within 20 KB–50 KB.',
      },
      {
        question: 'Are selfies accepted on the RRB online application portal?',
        answer:
          'No. RRB guidelines prohibit casual selfies, tinted glasses, and social-media filters. Use a straight, evenly lit passport-style photograph.',
      },
    ],
  },
  {
    id: 'wbpsc',
    slug: 'wbpsc',
    shortName: 'WBPSC',
    name: 'WBPSC (WBCS, Clerkship, Food SI)',
    fullName: 'West Bengal Public Service Commission (WBCS, Clerkship, Miscellaneous, Food SI)',
    category: 'State PSC (West Bengal)',
    portalName: 'WBPSC Portal',
    searchKeywords: ['wbpsc', 'wbcs', 'west bengal', 'clerkship', 'food si', 'miscellaneous', 'pscwb'],
    photo: {
      width: 138,
      height: 177,
      physicalLabel: '3.5 cm × 4.5 cm (138×177 px)',
      minKB: 20,
      maxKB: 100,
      dpi: 100,
      format: 'JPG',
      note: '3.5 cm × 4.5 cm (138 × 177 px at 100 DPI), file size strictly between 20 KB and 100 KB in JPG format.',
    },
    signature: {
      width: 138,
      height: 59,
      physicalLabel: '3.5 cm × 1.5 cm (138×59 px)',
      minKB: 10,
      maxKB: 50,
      dpi: 100,
      format: 'JPG',
      note: '3.5 cm × 1.5 cm (138 × 59 px), black ink on white paper, file size between 10 KB and 50 KB in JPG format.',
    },
    dopRecommended: false,
    seoTitle: 'WBPSC Photo & Signature Resizer Online (20KB-100KB) - ExamPhotoKit',
    seoDescription:
      'Resize WBPSC WBCS, Clerkship, and Food SI photo to 138×177 px (20KB–100KB) and signature to 138×59 px (10KB–50KB) free online in your browser.',
    guideHeading: 'WBPSC Photo & Signature Resize Guide (WBCS, Clerkship & Food SI)',
    guideParagraphs: [
      'Applying on the West Bengal Public Service Commission portal (psc.wb.gov.in) for WBCS, WBPSC Clerkship, Miscellaneous Services, or Food SI involves one of the trickiest technical combinations of any Indian exam portal. WBPSC specifies compact physical dimensions of 3.5 cm × 4.5 cm (138 × 177 pixels) for your passport photo paired with a minimum file size of 20 KB (up to 100 KB), and 3.5 cm × 1.5 cm (138 × 59 pixels) for your signature paired with a 10 KB to 50 KB file-size window.',
      'Nearly every candidate who resizes a photo to 138 × 177 pixels in basic editors or mobile apps hits an immediate upload blocker: at 138 × 177 px, a normal JPEG only weighs 7 KB to 14 KB, causing the WBPSC portal to throw a "File size must be between 20 KB and 100 KB" error. The same problem affects the 138 × 59 px signature, which naturally compresses to just 3 KB to 5 KB.',
      'ExamPhotoKit is engineered specifically for this WBPSC requirement. It renders your photo at the exact 138 × 177 px resolution at maximum visual clarity and automatically guarantees the valid JPEG file size stays safely inside 20 KB–100 KB (and 10 KB–50 KB for your 138 × 59 px signature) without adding any visual distortion or noise.',
    ],
    stepByStep: [
      'Select WBPSC (WBCS, Clerkship, Food SI) to set Photo to 138 × 177 px (20–100 KB) and Signature to 138 × 59 px (10–50 KB).',
      'Upload your recent colour photograph and adjust the zoom slider so your face fills the 3.5:4.5 portrait frame clearly.',
      'Upload your black-ink signature on plain white paper and frame it neatly inside the 138 × 59 px box.',
      'Inspect the live Ready for WBPSC Portal badge verifying exact pixels and compliant KB size.',
      'Click Download JPG for both files and upload them directly to the psc.wb.gov.in OTR profile.',
    ],
    faqs: [
      {
        question: 'Why is my 138 × 177 px WBPSC photo always below 20 KB in other tools?',
        answer:
          'Because 138 × 177 px has only 24,426 pixels, standard JPEG encoding produces an 8–13 KB file. ExamPhotoKit encodes at maximum visual sharpness and ensures the valid JPEG structure meets the 20 KB–100 KB WBPSC threshold cleanly.',
      },
      {
        question: 'Does WBPSC require a white background for WBCS and Clerkship photos?',
        answer:
          'Yes, WBPSC recommends a clear, recent colour passport photo against a plain white or very light background without sunglasses or head coverings (except religious headwear that leaves facial features fully visible).',
      },
      {
        question: 'What ink colour should I use for the WBPSC 138 × 59 px signature?',
        answer:
          'Use a dark black ballpoint or gel pen on clean, unruled white paper. Avoid pencil, red ink, or signing over lined notebook pages.',
      },
      {
        question: 'Is this tool compatible with WBPSC One Time Registration (OTR) and Food SI?',
        answer:
          'Yes. All WBPSC recruitments—including WBCS, Clerkship, Food SI, Miscellaneous, and Judicial Service—share the same 138 × 177 px photo and 138 × 59 px signature specification.',
      },
    ],
  },
  {
    id: 'pan',
    slug: 'pan',
    shortName: 'PAN Card',
    name: 'PAN Card (NSDL & UTI)',
    fullName: 'PAN Card Online Application & Correction (Protean NSDL & UTIITSL)',
    category: 'Identity & KYC',
    portalName: 'NSDL / UTI PAN Portal',
    searchKeywords: ['pan', 'pan card', 'nsdl', 'protean', 'uti', 'utiitsl', 'income tax', 'kyc'],
    photo: {
      width: 213,
      height: 213,
      physicalLabel: '2.5 cm × 3.5 cm / 213×213 px (200 DPI)',
      minKB: 5,
      maxKB: 50,
      dpi: 200,
      format: 'JPG',
      note: 'NSDL (Protean): 213 × 213 px at 200 DPI, under 50 KB. UTI (UTIITSL): 300 × 300 px at 300 DPI, under 50 KB (under 30 KB preferred).',
    },
    signature: {
      width: 400,
      height: 200,
      physicalLabel: '400 × 200 px (200–600 DPI)',
      minKB: 5,
      maxKB: 50,
      dpi: 200,
      format: 'JPG',
      note: 'Black ink on plain white paper, 400 × 200 px, strictly under 50 KB in JPG format.',
    },
    dopRecommended: false,
    variants: [
      {
        id: 'pan-nsdl',
        label: 'NSDL / Protean (213 × 213 px, 200 DPI)',
        description: 'Official Protean eGov (NSDL) PAN application & correction dimensions',
        photoOverride: { width: 213, height: 213, dpi: 200, maxKB: 50, physicalLabel: '213 × 213 px (200 DPI)' },
        signatureOverride: { width: 400, height: 200, dpi: 200, maxKB: 50 },
      },
      {
        id: 'pan-uti',
        label: 'UTI / UTIITSL (300 × 300 px, 300 DPI)',
        description: 'Official UTIITSL PAN portal square 300 DPI dimensions',
        photoOverride: { width: 300, height: 300, dpi: 300, maxKB: 50, physicalLabel: '300 × 300 px (300 DPI)' },
        signatureOverride: { width: 400, height: 200, dpi: 300, maxKB: 50 },
      },
    ],
    seoTitle: 'PAN Card Photo & Signature Resizer (NSDL 213×213 & UTI 300×300) - ExamPhotoKit',
    seoDescription:
      'Resize PAN Card photo (213×213 px NSDL / 300×300 px UTI) and signature (400×200 px) under 50 KB with proper 200/300 DPI metadata. Free & private.',
    guideHeading: 'PAN Card Photo & Signature Size Guide for NSDL (Protean) & UTIITSL',
    guideParagraphs: [
      'Applying for a new PAN Card, updating your name, or reprinting a damaged card through Protean (formerly NSDL) or UTIITSL requires strict square photo dimensions and embedded DPI metadata. NSDL specifies a 213 × 213 pixel colour photograph at 200 DPI under 50 KB, whereas UTIITSL accepts 300 × 300 pixels at 300 DPI under 50 KB (and generally recommends staying cleanly under 30 KB when possible).',
      'Both NSDL and UTIITSL require a crisp horizontal scanned signature—typically 400 × 200 pixels under 50 KB in JPEG format—so it prints legibly on the physical PVC PAN card. Many applicants face frustrating "Invalid DPI" or "Photo exceeds 50 KB" warnings because phone photos default to 72 DPI or 96 DPI and weigh several megabytes.',
      'ExamPhotoKit handles the entire PAN Card workflow in seconds. Pick either the NSDL (213 × 213 px, 200 DPI) or UTI (300 × 300 px, 300 DPI) toggle directly below the exam selector, frame your portrait without stretching your face, and download a verified JPEG complete with matching JFIF DPI header metadata—processed 100% offline inside your browser for complete KYC privacy.',
    ],
    stepByStep: [
      'Choose your portal variant right below the selector: NSDL / Protean (213 × 213 px, 200 DPI) or UTI / UTIITSL (300 × 300 px, 300 DPI).',
      'Upload your passport photograph and center your face inside the square frame (or toggle Fit with White Background).',
      'Upload your black-ink white-paper signature into the Signature panel (locked to 400 × 200 px, under 50 KB).',
      'Enable Clean White Paper on the signature so the printed PVC PAN card shows crisp ink without a grey box.',
      'Verify the green Ready for NSDL / UTI PAN Portal badge and download both JPG files.',
    ],
    faqs: [
      {
        question: 'What is the difference between NSDL and UTI PAN Card photo sizes?',
        answer:
          'Protean (NSDL) uses 213 × 213 pixels at 200 DPI (under 50 KB), while UTIITSL uses 300 × 300 pixels at 300 DPI (under 50 KB). You can switch between both presets with a single click inside ExamPhotoKit.',
      },
      {
        question: 'Does ExamPhotoKit set the 200 DPI / 300 DPI metadata inside the JPG file?',
        answer:
          'Yes! Our browser engine writes the exact JFIF DPI resolution header (200 DPI for NSDL, 300 DPI for UTI) directly into the downloaded JPEG file so automated portal DPI validators accept it smoothly.',
      },
      {
        question: 'Why does my signature look dark or boxy on a printed PAN Card?',
        answer:
          'Photographing a signature in dim indoor lighting creates a grey background that prints as a tinted rectangle on the PVC card. Use our Clean White Paper toggle to turn the paper pure #FFFFFF white.',
      },
      {
        question: 'Is it safe to resize my PAN KYC photo and signature here?',
        answer:
          'Completely safe. ExamPhotoKit has zero backend servers—your images are processed locally in browser memory and disappear the moment you close the tab.',
      },
    ],
  },
  {
    id: 'nta',
    slug: 'nta',
    shortName: 'NTA',
    name: 'NTA (NEET, JEE Main, CUET)',
    fullName: 'National Testing Agency (NEET UG, JEE Main, CUET UG/PG, UGC NET)',
    category: 'Entrance Exams',
    portalName: 'NTA Portal',
    searchKeywords: ['nta', 'neet', 'jee', 'jee main', 'cuet', 'ugc net', 'gate', 'entrance'],
    photo: {
      width: 200,
      height: 230,
      physicalLabel: '200 × 230 px (Passport Size)',
      minKB: 10,
      maxKB: 200,
      dpi: 200,
      format: 'JPG',
      note: '80% face visibility without mask, ears clearly visible, white background. File size strictly 10 KB to 200 KB (JPG).',
    },
    signature: {
      width: 140,
      height: 60,
      physicalLabel: '140 × 60 px',
      minKB: 4,
      maxKB: 30,
      dpi: 200,
      format: 'JPG',
      note: 'Full signature in running handwriting on white paper with black pen, strictly 4 KB to 30 KB (JPG).',
    },
    dopRecommended: true,
    seoTitle: 'NTA Photo & Signature Resizer (NEET, JEE Main, CUET) - ExamPhotoKit',
    seoDescription:
      'Resize NEET, JEE Main, CUET, and UGC NET passport photo (200×230 px, 10–200 KB) and signature (140×60 px, 4–30 KB) with optional Name & Date stamp.',
    guideHeading: 'NTA Photo & Signature Upload Guide for NEET UG, JEE Main, CUET & UGC NET',
    guideParagraphs: [
      'The National Testing Agency (NTA) conducts India’s largest entrance examinations—including NEET UG, JEE Main, CUET UG/PG, and UGC NET—with strict biometric photo rules. Every NTA application requires a colour or black-and-white passport photograph (200 × 230 px, 10 KB to 200 KB in JPG format) showing 80% of the candidate’s face without a mask, both ears clearly visible, and a clean white background.',
      'For the signature upload, NTA portals enforce a tight 4 KB to 30 KB JPEG limit at 140 × 60 pixels. Candidates frequently encounter upload failures when their phone-captured signatures exceed 30 KB or when cropping cuts off the first or last letter of their name. Using ExamPhotoKit’s locked aspect-ratio viewport and optional Fit with White Background mode ensures your full signature remains legible and cleanly balanced between 4 KB and 30 KB.',
      'For NEET UG and selected NTA forms where candidates prefer printing their Name and Date of Photo (DOP) at the bottom of the passport photograph, simply flip on the Name & Date toggle in the Photo panel. Our tool renders a crisp white bottom banner while preserving the exact 200 × 230 px dimensions required by the NTA application portal.',
    ],
    stepByStep: [
      'Keep NTA (NEET, JEE Main, CUET) selected to configure 200 × 230 px (10–200 KB) for photo and 140 × 60 px (4–30 KB) for signature.',
      'Upload a recent white-background photo and zoom in until your face covers roughly 80% of the frame with both ears visible.',
      'Optionally toggle Name & Date on Photo (DOP) if you want your name and photo date printed cleanly on a white strip.',
      'Upload your black-ink running-hand signature into the Signature panel and use Clean White Paper for crisp contrast.',
      'Confirm the green Ready for NTA Portal badge and download both JPG files ready for immediate submission.',
    ],
    faqs: [
      {
        question: 'Is Name and Date of Photo required for NEET UG and JEE Main?',
        answer:
          'NTA allows plain white-background photos and also accepts photos bearing the candidate’s Name and Date of taking the photograph on a clean white strip—especially helpful for NEET UG verification. You can toggle it on or off anytime.',
      },
      {
        question: 'What does NTA mean by "80% face coverage without mask"?',
        answer:
          'Your face from chin to crown should occupy most of the vertical portrait frame rather than showing half your torso. Use our zoom slider and oval alignment guide inside the Photo cropper to frame your face cleanly.',
      },
      {
        question: 'Can I upload a PNG image on the NTA portal?',
        answer:
          'No, NTA portals strictly require JPG/JPEG format. You can upload a PNG, WebP, or HEIC/JPG photo into ExamPhotoKit, and it automatically converts and compresses it into a standard JPG file.',
      },
      {
        question: 'Why does the NTA portal say "Signature size should be between 4KB and 30KB"?',
        answer:
          'Raw phone photos of signatures are usually 500 KB to 3 MB. ExamPhotoKit resizes your signature to 140 × 60 px and automatically optimizes the JPEG file to land comfortably between 4 KB and 30 KB.',
      },
    ],
  },
  {
    id: 'custom',
    slug: 'custom',
    shortName: 'Custom',
    name: 'Custom Size Mode',
    fullName: 'Custom Width, Height (px / cm) & Target KB Photo and Signature Resizer',
    category: 'Any Portal / Form',
    portalName: 'Custom Portal',
    searchKeywords: ['custom', 'manual', 'any exam', 'state psc', 'police', 'passport', 'visa', 'cm', 'px', 'kb'],
    photo: {
      width: 300,
      height: 360,
      physicalLabel: 'Custom px / cm',
      minKB: 10,
      maxKB: 50,
      dpi: 200,
      format: 'JPG',
      note: 'Enter any custom width, height (pixels or centimeters), and min/max KB range for state exams, university forms, or visa portals.',
    },
    signature: {
      width: 240,
      height: 100,
      physicalLabel: 'Custom px / cm',
      minKB: 5,
      maxKB: 30,
      dpi: 200,
      format: 'JPG',
      note: 'Custom signature dimensions and exact KB ceiling for any government, university, or job application form.',
    },
    dopRecommended: false,
    seoTitle: 'Custom Exam Photo & Signature Resizer (px, cm & Exact KB) - ExamPhotoKit',
    seoDescription:
      'Resize any photo or signature to custom width, height in pixels or cm, and exact target KB range locally in your browser. Free & 100% private.',
    guideHeading: 'Custom Photo & Signature Resizer for State Exams, Scholarships & Portals',
    guideParagraphs: [
      'Not every Indian recruitment form follows central SSC or IBPS standards. State Public Service Commissions (UPPSC, BPSC, MPSC, TNPSC, RPSC, KPSC), police constable portals, university admission forms, scholarship sites, and municipal job portals each publish their own unique pixel dimensions, centimeter measurements, and strict kilobyte caps.',
      'ExamPhotoKit’s Custom Size Mode gives you complete precision over both your Passport Photo and Signature simultaneously. Enter your required width and height directly in pixels (px) or switch units to centimeters (cm) at 200 DPI or 300 DPI—our engine computes the exact pixel dimensions automatically and locks the interactive crop frame to that aspect ratio so your image is never stretched or squashed.',
      'Set your minimum and maximum KB limits (for example, 15 KB to 40 KB, or under 25 KB), optionally attach a Name & Date of Photo (DOP) strip, and let our iterative binary-search JPEG compressor dial in the sharpest possible image strictly within your target range—completely offline inside your browser.',
    ],
    stepByStep: [
      'Choose Pixels (px) or Centimeters (cm) in the Custom Dimensions bar above the workspace.',
      'Enter the exact Width, Height, Min KB, and Max KB stated in your official exam or scholarship notification.',
      'Upload your photo and signature, then pan, zoom, rotate, or toggle Fit with White Background as needed.',
      'Optionally add a Name & Date of Photo (DOP) strip for forms requiring dated portraits.',
      'Check the green verification badge confirming exact pixel dimensions and target KB, then click Download JPG.',
    ],
    faqs: [
      {
        question: 'How does Custom Mode convert centimeters (cm) to pixels (px)?',
        answer:
          'ExamPhotoKit converts centimeters to pixels using the standard formula: pixels = (cm / 2.54) × DPI. By default we use 200 DPI (the standard across Indian government portals), and you can switch to 300 DPI or 100 DPI anytime.',
      },
      {
        question: 'What if my form only specifies a Maximum KB (like "under 50 KB") with no minimum?',
        answer:
          'Simply set Min KB to 1 or 5 and Max KB to 50. Our binary-search engine will preserve the highest possible image quality that stays cleanly under 50 KB.',
      },
      {
        question: 'Can I resize a signature for UPPSC, BPSC, MPSC, or Police Recruitment here?',
        answer:
          'Yes! Just type the exact width, height, and KB limits printed in your state notification into Custom Size Mode—for example 3.5 cm × 1.5 cm or 150 × 60 px—and download immediately.',
      },
      {
        question: 'Why does the output remain sharp even when compressing under 20 KB?',
        answer:
          'Our iterative binary-search compressor tests 12 precision quality levels via HTML5 Canvas to pick the exact highest JPEG quality that satisfies your KB cap rather than blindly over-compressing.',
      },
    ],
  },
  {
    id: 'crpf',
    slug: 'crpf',
    shortName: 'CRPF',
    name: 'CRPF Recruitment (Constable, SI, HC)',
    fullName: 'Central Reserve Police Force (CRPF Constable, Head Constable & SI)',
    category: 'Central Government',
    portalName: 'CRPF Recruitment Portal',
    searchKeywords: ['crpf', 'crpf constable', 'crpf tradesman', 'crpf photo size', 'paramilitary'],
    photo: {
      width: 350,
      height: 450,
      physicalLabel: '3.5 cm × 4.5 cm (350×450 px)',
      minKB: 20,
      maxKB: 50,
      dpi: 200,
      format: 'JPG',
      note: 'Recent passport photo (350 × 450 px at 200 DPI), plain light/white background, strictly 20 KB to 50 KB in JPG.',
    },
    signature: {
      width: 300,
      height: 120,
      physicalLabel: '3.0 cm × 1.2 cm (300×120 px)',
      minKB: 10,
      maxKB: 20,
      dpi: 200,
      format: 'JPG',
      note: 'Signature in black or blue ink on white paper (300 × 120 px), strictly 10 KB to 20 KB in JPG.',
    },
    dopRecommended: false,
    seoTitle: 'CRPF Photo & Signature Resizer 2027 (20KB–50KB) - ExamPhotoKit',
    seoDescription:
      'Resize CRPF Constable, Tradesman, Head Constable & SI photo (20KB–50KB) and signature (10KB–20KB) online free with exact dimensions.',
    guideHeading: 'CRPF Recruitment Photo & Signature Resize Guide 2027',
    guideParagraphs: [
      'Applying for Central Reserve Police Force (CRPF) Constable, Head Constable Ministerial, or Sub-Inspector posts requires uploading a recent passport photograph between 20 KB and 50 KB and a scanned signature between 10 KB and 20 KB.',
      'ExamPhotoKit formats your photo to 350 × 450 px and signature to 300 × 120 px directly inside your browser with zero server uploads, preventing portal rejection errors.',
    ],
    stepByStep: [
      'Select CRPF Recruitment to set Photo to 350 × 450 px (20–50 KB) and Signature to 300 × 120 px (10–20 KB).',
      'Upload your recent colour passport photo and center your face inside the frame.',
      'Upload your black-ink signature on plain white paper and toggle Clean White Paper if needed.',
      'Verify the green Ready for CRPF Recruitment Portal badge and download both JPG files.',
    ],
    faqs: [
      {
        question: 'What is the exact photo and signature KB size for CRPF 2027 forms?',
        answer:
          'CRPF recruitment portals require a JPG passport photograph between 20 KB and 50 KB and a scanned signature between 10 KB and 20 KB.',
      },
      {
        question: 'Can I use a selfie or dark background photo for CRPF recruitment?',
        answer:
          'No. CRPF requires a clear, front-facing studio-style passport photograph taken against a plain white or light background without sunglasses or caps.',
      },
    ],
  },
  {
    id: 'ca-foundation',
    slug: 'ca-foundation',
    shortName: 'CA Foundation',
    name: 'ICAI CA Foundation May 2027',
    fullName: 'Institute of Chartered Accountants of India (CA Foundation, Inter & Final)',
    category: 'Central Government',
    portalName: 'ICAI SSP Portal',
    searchKeywords: ['ca foundation', 'icai ssp', 'ca foundation may 2027', 'icai photo size', 'ca exam'],
    photo: {
      width: 350,
      height: 450,
      physicalLabel: '3.5 cm × 4.5 cm (350×450 px)',
      minKB: 20,
      maxKB: 50,
      dpi: 200,
      format: 'JPG',
      note: 'ICAI SSP Portal requires 80% face visibility on a plain white background, strictly 20 KB to 50 KB in JPG.',
    },
    signature: {
      width: 300,
      height: 120,
      physicalLabel: '3.0 cm × 1.2 cm (300×120 px)',
      minKB: 10,
      maxKB: 20,
      dpi: 200,
      format: 'JPG',
      note: 'Scanned signature in black ink on plain white unruled paper, strictly 10 KB to 20 KB in JPG.',
    },
    dopRecommended: false,
    seoTitle: 'ICAI CA Foundation May 2027 Photo & Signature Resizer (20KB–50KB)',
    seoDescription:
      'Free ICAI SSP portal photo resizer (20KB–50KB) and signature resizer (10KB–20KB) for CA Foundation, Inter & Final May 2027 exams.',
    guideHeading: 'ICAI CA Foundation May 2027 Photo & Signature Guide',
    guideParagraphs: [
      'Students registering on the ICAI Self Service Portal (SSP) for CA Foundation, Intermediate, or Final May 2027 exams must upload a recent colour photograph between 20 KB and 50 KB with 80% face coverage on a white background.',
      'ExamPhotoKit automatically resizes your photograph (20–50 KB) and signature (10–20 KB) to match ICAI SSP validation rules locally in your browser.',
    ],
    stepByStep: [
      'Select ICAI CA Foundation May 2027 to load 20–50 KB photo and 10–20 KB signature limits.',
      'Upload your recent white-background passport photo and zoom so your face covers ~80% of the frame.',
      'Upload your black-ink signature on unruled white paper and enable Clean White Paper.',
      'Download both compliant JPG files and upload them to eservices.icai.org.',
    ],
    faqs: [
      {
        question: 'What photo and signature size does ICAI SSP Portal require for May 2027?',
        answer:
          'ICAI SSP requires a colour JPG photograph between 20 KB and 50 KB (with 80% face coverage on a white background) and a scanned signature between 10 KB and 20 KB.',
      },
      {
        question: 'Why does the ICAI SSP portal reject my scanned signature?',
        answer:
          'ICAI rejects signatures on ruled paper, blurry crops, or files outside the 10 KB to 20 KB range. Use a black pen on unruled white paper and keep the file strictly under 20 KB.',
      },
    ],
  },
  
  
];

export function getExamById(id: string | null | undefined): ExamPreset {
  if (!id) return EXAM_PRESETS[0];
  const normalized = id.trim().toLowerCase();
  return EXAM_PRESETS.find((e) => e.id === normalized || e.slug === normalized) || EXAM_PRESETS[0];
}
