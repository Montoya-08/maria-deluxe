import { useId } from 'react';
import type { CharacterCrop, Look, TreatmentState } from '../types';
import {
  BASE_LOOK,
  BLEMISH_POINTS,
  BLUSHES,
  EYESHADOWS,
  EYELINERS,
  FACE_DETAILS,
  HAIRSTYLES,
  INITIAL_FACE,
  INITIAL_HAIR,
  LIPSTICKS,
  MASCARAS,
  MASKS,
  getHairColor,
  getMakeup,
  getSkinTone,
  getWardrobeItem,
} from '../data/catalog';

const VIEW_BOXES: Record<CharacterCrop, string> = {
  full: '0 0 440 870',
  head: '85 58 270 320',
  bust: '60 58 320 600',
  outfit: '58 310 324 520',
};

const INITIAL_TREATMENT: TreatmentState = {
  hair: { ...INITIAL_HAIR },
  face: { ...INITIAL_FACE, removedBlemishes: [] },
};

const WAVES_BACK =
  'M220 78 C140 78 101 136 103 219 C105 280 87 353 77 438 C69 512 76 590 97 656 C123 651 141 628 145 598 C129 522 129 454 148 392 C129 329 137 236 220 217 C303 236 311 329 292 392 C311 454 311 522 295 598 C299 628 317 651 343 656 C364 590 371 512 363 438 C353 353 335 280 337 219 C339 136 300 78 220 78Z';

const BOB_BACK =
  'M220 82 C143 82 106 136 108 220 C109 274 100 321 108 371 C124 389 147 379 155 352 C142 311 141 264 153 228 C132 192 157 139 220 131 C283 139 308 192 287 228 C299 264 298 311 285 352 C293 379 316 389 332 371 C340 321 331 274 332 220 C334 136 297 82 220 82Z';

const CAP_BACK =
  'M220 80 C143 80 105 138 107 223 C108 272 118 306 127 332 C147 345 168 327 169 306 C155 274 150 232 158 205 C171 161 194 141 220 141 C246 141 269 161 282 205 C290 232 285 274 271 306 C272 327 293 345 313 332 C322 306 332 272 333 223 C335 138 297 80 220 80Z';

const PIXIE_BACK =
  'M220 82 C151 82 112 134 112 204 C112 242 121 274 132 296 C151 304 168 289 168 268 C155 248 150 227 157 210 C169 180 191 165 220 165 C249 165 271 180 283 210 C290 227 285 248 272 268 C272 289 289 304 308 296 C319 274 328 242 328 204 C328 134 289 82 220 82Z';

const CURLS_BACK =
  'M220 74 C138 74 96 137 100 224 C103 277 85 340 74 408 C64 474 75 548 99 612 C85 639 98 662 121 659 C114 690 133 708 152 692 C149 721 174 733 188 706 C196 733 225 738 235 707 C251 734 278 723 277 695 C299 710 320 688 310 660 C335 661 347 638 332 612 C356 548 367 474 357 408 C346 340 328 277 331 224 C335 137 302 74 220 74Z';

const PONYTAIL =
  'M278 103 C320 86 352 112 350 154 C348 193 332 228 337 274 C342 322 357 355 353 390 C341 398 327 381 319 354 C299 300 297 247 307 203 C312 179 309 149 280 139Z';

function layeredBlur(id: string) {
  return (
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="5" />
    </filter>
  );
}

function hairBubblePositions() {
  return [
    [166, 151, 13], [196, 130, 16], [236, 128, 14], [270, 151, 15], [296, 190, 12],
    [150, 201, 11], [205, 158, 9], [254, 160, 8], [130, 260, 9], [310, 278, 10],
    [142, 326, 8], [296, 342, 9], [118, 408, 7], [326, 428, 8], [132, 496, 6],
    [312, 514, 7], [148, 570, 6], [292, 584, 6], [174, 118, 7], [266, 120, 7],
  ];
}

const BUBBLES = hairBubblePositions();

const FRECKLES = [
  [190, 264, 1.5], [197, 258, 1.2], [204, 268, 1.4], [212, 263, 1.1],
  [229, 262, 1.2], [236, 267, 1.4], [243, 258, 1.2], [250, 264, 1.3],
  [200, 273, 1.1], [240, 273, 1.1],
];

const GLITTER = [
  [176, 266], [189, 253], [252, 254], [265, 268], [196, 278], [245, 280],
];

function Star({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <path
      d={`M${x} ${y - size} L${x + size * 0.25} ${y - size * 0.25} L${x + size} ${y} L${x + size * 0.25} ${y + size * 0.25} L${x} ${y + size} L${x - size * 0.25} ${y + size * 0.25} L${x - size} ${y} L${x - size * 0.25} ${y - size * 0.25} Z`}
      fill={color}
    />
  );
}

function HairBack({
  style,
  fill,
  veil,
  veilColor,
}: {
  style: string;
  fill: string;
  veil: boolean;
  veilColor: string;
}) {
  return (
    <g>
      {veil ? (
        <path
          d="M160 106 C105 160 92 300 108 470 C120 604 154 706 220 744 C286 706 320 604 332 470 C348 300 335 160 280 106 Z"
          fill={veilColor}
          opacity="0.55"
          stroke={veilColor}
          strokeWidth="1"
        />
      ) : null}
      {style === 'bob' ? (
        <path d={BOB_BACK} fill={fill} />
      ) : style === 'ponytail' ? (
        <>
          <path d={PONYTAIL} fill={fill} />
          <path d={CAP_BACK} fill={fill} />
        </>
      ) : style === 'bun' ? (
        <>
          <path d={CAP_BACK} fill={fill} />
          <ellipse cx="282" cy="122" rx="47" ry="38" fill={fill} transform="rotate(-16 282 122)" />
          <path d="M258 143 C274 155 302 152 316 134" stroke="#00000033" strokeWidth="2" fill="none" />
        </>
      ) : style === 'curls' ? (
        <>
          <path d={CURLS_BACK} fill={fill} />
          {[
            [114, 302, 24], [100, 372, 23], [105, 444, 22], [120, 518, 20],
            [326, 302, 24], [340, 372, 23], [335, 444, 22], [320, 518, 20],
            [142, 584, 18], [298, 584, 18],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={fill} />
          ))}
        </>
      ) : style === 'pixie' ? (
        <path d={PIXIE_BACK} fill={fill} />
      ) : (
        <path d={WAVES_BACK} fill={fill} />
      )}
    </g>
  );
}

function HairFront({
  style,
  fill,
  shine,
}: {
  style: string;
  fill: string;
  shine: string;
}) {
  const commonTop =
    'M220 94 C167 94 137 128 139 190 C147 161 169 143 201 139 C212 143 228 143 239 139 C271 143 293 161 301 190 C303 128 273 94 220 94Z';

  return (
    <g>
      {style === 'bob' ? (
        <>
          <path d={commonTop} fill={fill} />
          <path d="M143 143 C163 117 194 106 220 106 C246 106 277 117 297 143 C305 172 302 198 297 220 C288 178 264 155 220 151 C176 155 152 178 143 220 C138 198 135 172 143 143Z" fill={fill} />
          <path d="M154 151 C175 151 194 162 200 178 C179 178 162 183 150 194Z" fill={fill} />
        </>
      ) : style === 'ponytail' || style === 'bun' ? (
        <>
          <path d={commonTop} fill={fill} />
          <path d="M145 186 C154 154 179 136 212 133 C200 149 194 166 193 186 C175 173 157 173 145 186Z" fill={fill} opacity="0.86" />
          <path d="M295 185 C286 153 262 136 230 133 C242 149 247 166 248 186 C266 173 283 173 295 185Z" fill={fill} opacity="0.86" />
          <path d="M182 116 C205 102 244 101 267 118" stroke={shine} strokeWidth="2.2" fill="none" opacity="0.45" />
        </>
      ) : style === 'pixie' ? (
        <>
          <path d={commonTop} fill={fill} />
          <path d="M146 167 C155 131 179 108 216 105 C198 126 188 149 186 171 C167 158 155 159 146 167Z" fill={fill} />
          <path d="M294 166 C285 130 261 107 226 105 C244 126 254 149 256 171 C275 158 286 159 294 166Z" fill={fill} />
          <path d="M166 124 C188 106 218 100 246 107" stroke={shine} strokeWidth="2.4" fill="none" opacity="0.4" />
        </>
      ) : style === 'curls' ? (
        <>
          <path d={commonTop} fill={fill} />
          {[
            [151, 151, 18], [172, 127, 17], [202, 115, 18], [238, 112, 17], [268, 124, 18],
            [288, 150, 17], [141, 193, 14], [300, 193, 14],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={fill} />
          ))}
          <path d="M168 127 C191 110 218 103 247 111" stroke={shine} strokeWidth="2.2" fill="none" opacity="0.35" />
        </>
      ) : style === 'hollywood' ? (
        <>
          <path d={commonTop} fill={fill} />
          <path d="M151 166 C160 126 194 104 229 107 C211 123 196 148 191 178 C177 164 164 160 151 166Z" fill={fill} />
          <path d="M282 182 C293 149 285 121 265 109 C286 113 303 138 305 176 C298 173 290 174 282 182Z" fill={fill} />
          <path d="M166 121 C191 105 222 100 250 110" stroke={shine} strokeWidth="2.5" fill="none" opacity="0.42" />
        </>
      ) : (
        <>
          <path d={commonTop} fill={fill} />
          <path d="M148 173 C156 139 181 117 216 112 C202 132 195 154 194 181 C178 163 162 161 148 173Z" fill={fill} />
          <path d="M292 173 C284 139 259 117 224 112 C238 132 245 154 246 181 C262 163 278 161 292 173Z" fill={fill} />
          <path d="M158 127 C182 108 212 100 242 107" stroke={shine} strokeWidth="2.2" fill="none" opacity="0.38" />
        </>
      )}
    </g>
  );
}

function Robe({ color }: { color: string }) {
  return (
    <g>
      <path
        d="M178 337 C144 352 130 388 133 432 L146 610 C164 629 276 629 294 610 L307 432 C310 388 296 352 262 337 C250 358 232 368 220 368 C208 368 190 358 178 337Z"
        fill={color}
      />
      <path d="M178 337 C192 365 205 382 220 394 C235 382 248 365 262 337" fill="none" stroke="#FFFFFF88" strokeWidth="3" />
      <path d="M220 396 L220 620" stroke="#00000013" strokeWidth="2" />
      <path d="M153 466 C182 474 258 474 287 466" stroke="#B98B98" strokeWidth="7" opacity="0.6" />
      <path d="M153 466 C182 474 258 474 287 466" stroke="#FFFFFF55" strokeWidth="2" />
      <path d="M160 371 C171 402 178 442 181 485" stroke="#00000010" strokeWidth="2" fill="none" />
      <path d="M280 371 C269 402 262 442 259 485" stroke="#00000010" strokeWidth="2" fill="none" />
    </g>
  );
}

function Dress({ id }: { id: string }) {
  const item = getWardrobeItem(id);
  if (!item) return null;
  const { color, secondary, variant } = item;

  const bodice = (
    <>
      <path
        d="M171 341 C158 368 154 407 158 448 L166 536 L274 536 L282 448 C286 407 282 368 269 341 C251 356 239 361 220 361 C201 361 189 356 171 341Z"
        fill={color}
      />
      <path d="M171 341 C187 352 202 357 220 357 C238 357 253 352 269 341" fill="none" stroke={secondary} strokeWidth="2.5" opacity="0.8" />
      <path d="M220 363 L220 532" stroke="#00000010" strokeWidth="2" />
    </>
  );

  if (variant === 'wedding') {
    return (
      <g>
        {bodice}
        <path d="M166 520 C120 590 86 710 76 814 C140 838 300 838 364 814 C354 710 320 590 274 520Z" fill={secondary} opacity="0.9" />
        <path d="M166 520 C130 604 104 714 98 808 C158 828 282 828 342 808 C336 714 310 604 274 520Z" fill={color} />
        <path d="M154 576 C132 654 118 738 118 798" stroke="#FFFFFF99" strokeWidth="2" fill="none" />
        <path d="M286 576 C308 654 322 738 322 798" stroke="#FFFFFF99" strokeWidth="2" fill="none" />
        <path d="M186 540 C172 626 160 732 160 804" stroke="#D9C1B3" strokeWidth="1.5" fill="none" opacity="0.6" />
        <path d="M254 540 C268 626 280 732 280 804" stroke="#D9C1B3" strokeWidth="1.5" fill="none" opacity="0.6" />
        <ellipse cx="220" cy="530" rx="54" ry="11" fill={secondary} />
      </g>
    );
  }

  if (variant === 'mermaid') {
    return (
      <g>
        {bodice}
        <path d="M166 528 C154 600 148 666 160 704 C184 724 256 724 280 704 C292 666 286 600 274 528Z" fill={color} />
        <path d="M160 700 C128 744 102 792 94 828 C152 846 288 846 346 828 C338 792 312 744 280 700 C252 720 188 720 160 700Z" fill={color} />
        <path d="M174 552 C166 612 166 662 176 696" stroke={secondary} strokeWidth="2" fill="none" opacity="0.5" />
        <path d="M266 552 C274 612 274 662 264 696" stroke={secondary} strokeWidth="2" fill="none" opacity="0.5" />
        <path d="M178 724 C206 736 234 736 262 724" stroke="#FFFFFF44" strokeWidth="2" fill="none" />
      </g>
    );
  }

  if (variant === 'slip') {
    return (
      <g>
        <path d="M166 348 C177 378 188 390 220 406 C252 390 263 378 274 348 C284 386 284 436 278 480 C270 556 250 640 220 676 C190 640 170 556 162 480 C156 436 156 386 166 348Z" fill={color} />
        <path d="M178 354 C172 392 174 446 186 506" stroke={secondary} strokeWidth="1.8" fill="none" opacity="0.65" />
        <path d="M262 354 C268 392 266 446 254 506" stroke={secondary} strokeWidth="1.8" fill="none" opacity="0.65" />
        <path d="M220 410 L220 660" stroke="#FFFFFF18" strokeWidth="2" />
        <path d="M184 414 C200 421 240 421 256 414" stroke="#FFFFFF55" strokeWidth="1.5" fill="none" />
      </g>
    );
  }

  const skirt =
    variant === 'aline'
      ? 'M166 524 C128 610 102 720 96 812 C154 832 286 832 344 812 C338 720 312 610 274 524Z'
      : 'M166 522 C128 596 100 700 90 812 C150 838 290 838 350 812 C340 700 312 596 274 522Z';

  return (
    <g>
      {bodice}
      <path d={skirt} fill={color} />
      <path d={skirt} fill="url(#dressShade)" opacity="0.45" />
      <path d="M166 522 C192 534 248 534 274 522" stroke={secondary} strokeWidth="7" opacity="0.9" />
      <path d="M166 522 C192 534 248 534 274 522" stroke="#FFFFFF66" strokeWidth="2" />
      <path d="M196 542 C184 630 170 730 164 812" stroke={secondary} strokeWidth="2" fill="none" opacity="0.5" />
      <path d="M244 542 C256 630 270 730 276 812" stroke={secondary} strokeWidth="2" fill="none" opacity="0.5" />
      <path d="M220 540 C214 632 212 730 212 816" stroke="#FFFFFF22" strokeWidth="2" fill="none" />
      {variant === 'gown' || variant === 'aline' ? (
        <path d="M118 748 C160 764 280 764 322 748" stroke="#FFFFFF44" strokeWidth="2" fill="none" />
      ) : null}
    </g>
  );
}

function Top({ id }: { id: string }) {
  const item = getWardrobeItem(id);
  if (!item) return null;
  const { color, secondary, variant } = item;

  if (variant === 'blazer') {
    return (
      <g>
        <path d="M163 339 C145 356 140 392 143 454 L154 540 L198 540 L208 404 L188 354Z" fill={color} />
        <path d="M277 339 C295 356 300 392 297 454 L286 540 L242 540 L232 404 L252 354Z" fill={color} />
        <path d="M188 352 L220 424 L208 530 L190 530Z" fill={secondary} opacity="0.45" />
        <path d="M252 352 L220 424 L232 530 L250 530Z" fill={secondary} opacity="0.45" />
        <path d="M163 339 L188 354 L187 382 L156 370Z" fill={color} />
        <path d="M277 339 L252 354 L253 382 L284 370Z" fill={color} />
      </g>
    );
  }

  if (variant === 'offshoulder') {
    return (
      <g>
        <path d="M150 362 C170 377 192 384 220 384 C248 384 270 377 290 362 L282 466 L158 466Z" fill={color} />
        <path d="M156 352 C174 367 194 374 220 374 C246 374 266 367 284 352" stroke={secondary} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M196 386 C206 412 234 412 244 386" stroke="#FFFFFF55" strokeWidth="2" fill="none" />
      </g>
    );
  }

  if (variant === 'blouse') {
    return (
      <g>
        <path d="M167 340 C150 358 146 398 151 452 L158 528 L282 528 L289 452 C294 398 290 358 273 340 C251 357 237 363 220 363 C203 363 189 357 167 340Z" fill={color} />
        <path d="M186 348 C196 370 204 378 220 386 C236 378 244 370 254 348" fill="none" stroke={secondary} strokeWidth="2.4" />
        <path d="M220 386 L220 524" stroke={secondary} strokeWidth="1.4" opacity="0.7" />
        <circle cx="220" cy="416" r="2" fill={secondary} />
        <circle cx="220" cy="458" r="2" fill={secondary} />
        <circle cx="220" cy="500" r="2" fill={secondary} />
        <path d="M162 372 C154 410 155 454 160 492" stroke="#FFFFFF66" strokeWidth="2" fill="none" />
      </g>
    );
  }

  if (variant === 'corset') {
    return (
      <g>
        <path d="M170 341 C183 356 202 363 220 363 C238 363 257 356 270 341 C281 380 282 424 274 460 L262 534 L178 534 L166 460 C158 424 159 380 170 341Z" fill={color} />
        <path d="M190 382 L250 382" stroke={secondary} strokeWidth="1.5" />
        <path d="M190 410 L250 410" stroke={secondary} strokeWidth="1.5" />
        <path d="M190 438 L250 438" stroke={secondary} strokeWidth="1.5" />
        <path d="M190 466 L250 466" stroke={secondary} strokeWidth="1.5" />
        <path d="M214 375 L226 385 L214 395 L226 405 L214 415 L226 425 L214 435 L226 445 L214 455 L226 465 L214 475" stroke={secondary} strokeWidth="1.4" fill="none" />
        <path d="M177 371 C190 358 205 354 220 354 C235 354 250 358 263 371" fill="none" stroke="#FFFFFF66" strokeWidth="3" />
      </g>
    );
  }

  return (
    <g>
      <path d="M169 343 C153 359 150 394 155 438 L162 484 L278 484 L285 438 C290 394 287 359 271 343 C250 358 237 363 220 363 C203 363 190 358 169 343Z" fill={color} />
      <path d="M172 352 C188 362 205 367 220 367 C235 367 252 362 268 352" stroke={secondary} strokeWidth="7" opacity="0.85" fill="none" />
      {Array.from({ length: 8 }).map((_, index) => (
        <path key={index} d={`M${178 + index * 12} 374 L${179 + index * 12} 476`} stroke={secondary} strokeWidth="1.2" opacity="0.5" />
      ))}
    </g>
  );
}

function Skirt({ id }: { id: string }) {
  const item = getWardrobeItem(id);
  if (!item) return null;
  const { color, secondary, variant } = item;

  if (variant === 'pencil') {
    return (
      <g>
        <path d="M160 518 C154 574 156 658 166 706 C194 718 246 718 274 706 C284 658 286 574 280 518Z" fill={color} />
        <path d="M160 518 C190 528 250 528 280 518" stroke={secondary} strokeWidth="6" />
        <path d="M220 530 L220 704" stroke="#FFFFFF18" strokeWidth="2" />
      </g>
    );
  }

  if (variant === 'tulle') {
    return (
      <g>
        <path d="M158 518 C118 584 96 676 92 754 C152 786 288 786 348 754 C344 676 322 584 282 518Z" fill={color} opacity="0.72" />
        <path d="M158 518 C130 592 114 686 114 762 C168 780 272 780 326 762 C326 686 310 592 282 518Z" fill={secondary} opacity="0.7" />
        <path d="M158 518 C128 600 108 694 104 768 C160 792 280 792 336 768 C332 694 312 600 282 518Z" fill="none" stroke={color} strokeWidth="2" />
        <path d="M160 518 C190 530 250 530 280 518" stroke="#FFFFFF99" strokeWidth="7" />
      </g>
    );
  }

  if (variant === 'denim') {
    return (
      <g>
        <path d="M158 518 C150 570 150 624 158 664 L282 664 C290 624 290 570 282 518Z" fill={color} />
        <path d="M160 518 C190 528 250 528 280 518" stroke={secondary} strokeWidth="6" />
        <path d="M176 534 C184 572 184 620 178 650" stroke={secondary} strokeWidth="1.4" fill="none" strokeDasharray="4 4" />
        <path d="M264 534 C256 572 256 620 262 650" stroke={secondary} strokeWidth="1.4" fill="none" strokeDasharray="4 4" />
        <path d="M158 540 C190 548 250 548 282 540" stroke={secondary} strokeWidth="1.4" fill="none" />
      </g>
    );
  }

  if (variant === 'satin') {
    return (
      <g>
        <path d="M160 520 C150 590 146 674 152 730 C188 744 252 744 288 730 C294 674 290 590 280 520Z" fill={color} />
        <path d="M178 528 C170 588 170 662 176 716" stroke={secondary} strokeWidth="2" fill="none" opacity="0.8" />
        <path d="M262 528 C270 588 270 662 264 716" stroke={secondary} strokeWidth="2" fill="none" opacity="0.8" />
        <path d="M160 520 C190 530 250 530 280 520" stroke="#FFFFFF88" strokeWidth="5" />
      </g>
    );
  }

  return (
    <g>
      <path d="M158 518 C122 600 100 700 94 784 C154 812 286 812 346 784 C340 700 318 600 282 518Z" fill={color} />
      {Array.from({ length: 10 }).map((_, index) => (
        <path
          key={index}
          d={`M${174 + index * 10} 532 L${94 + index * 28} 790`}
          stroke={secondary}
          strokeWidth="1.2"
          opacity="0.55"
        />
      ))}
      <path d="M158 518 C190 530 250 530 282 518" stroke={secondary} strokeWidth="6" />
    </g>
  );
}

function Shoes({ id }: { id: string }) {
  const item = getWardrobeItem(id);
  if (!item) return null;
  const { color, secondary, variant } = item;

  if (variant === 'sneakers') {
    return (
      <g>
        <path d="M137 812 C142 800 157 798 166 808 L201 818 C207 829 198 839 183 839 L139 836 C132 830 132 820 137 812Z" fill={color} />
        <path d="M303 812 C298 800 283 798 274 808 L239 818 C233 829 242 839 257 839 L301 836 C308 830 308 820 303 812Z" fill={color} />
        <path d="M137 826 L203 830" stroke={secondary} strokeWidth="2" />
        <path d="M303 826 L237 830" stroke={secondary} strokeWidth="2" />
      </g>
    );
  }

  if (variant === 'boots') {
    return (
      <g>
        <path d="M147 690 L204 690 L206 818 C208 834 194 842 178 838 C166 834 158 824 155 810Z" fill={color} />
        <path d="M293 690 L236 690 L234 818 C232 834 246 842 262 838 C274 834 282 824 285 810Z" fill={color} />
        <path d="M147 724 L205 724" stroke={secondary} strokeWidth="2" />
        <path d="M293 724 L235 724" stroke={secondary} strokeWidth="2" />
      </g>
    );
  }

  if (variant === 'sandals') {
    return (
      <g>
        <path d="M139 828 C154 816 176 816 198 828" stroke={secondary} strokeWidth="5" fill="none" />
        <path d="M301 828 C286 816 264 816 242 828" stroke={secondary} strokeWidth="5" fill="none" />
        <path d="M154 810 C162 820 176 824 187 820" stroke={color} strokeWidth="3" fill="none" />
        <path d="M286 810 C278 820 264 824 253 820" stroke={color} strokeWidth="3" fill="none" />
      </g>
    );
  }

  return (
    <g>
      <path d="M148 810 C160 800 180 800 198 812 L208 830 C209 839 199 844 186 840 L146 832 C140 824 141 816 148 810Z" fill={color} />
      <path d="M292 810 C280 800 260 800 242 812 L232 830 C231 839 241 844 254 840 L294 832 C300 824 299 816 292 810Z" fill={color} />
      <path d="M198 827 L206 841 M242 827 L234 841" stroke={secondary} strokeWidth="3" />
    </g>
  );
}

function Necklace({ id }: { id: string }) {
  const item = getWardrobeItem(id);
  if (!item) return null;
  const { color, secondary, variant } = item;

  if (variant === 'choker') {
    return (
      <g>
        <path d="M188 369 C208 378 232 378 252 369" stroke={color} strokeWidth="7" fill="none" />
        <path d="M188 369 C208 378 232 378 252 369" stroke={secondary} strokeWidth="1.2" fill="none" strokeDasharray="3 3" />
        <circle cx="220" cy="382" r="4" fill={secondary} />
      </g>
    );
  }

  if (variant === 'chain') {
    return (
      <g>
        <path d="M186 366 C202 400 238 400 254 366" stroke={color} strokeWidth="2.2" fill="none" />
        <circle cx="220" cy="399" r="4.5" fill={secondary} />
      </g>
    );
  }

  if (variant === 'statement') {
    return (
      <g>
        <path d="M185 366 C200 401 240 401 255 366" stroke={secondary} strokeWidth="2" fill="none" />
        <path d="M220 393 L232 408 L220 427 L208 408Z" fill={color} />
        <path d="M220 397 L227 408 L220 419 L213 408Z" fill="#FFFFFF55" />
      </g>
    );
  }

  return (
    <g>
      {[0, 1, 2, 3, 4, 5, 6].map((index) => {
        const x = 187 + index * 11;
        const y = 371 + Math.sin((index / 6) * Math.PI) * 13;
        return <circle key={index} cx={x} cy={y} r="3.4" fill={color} stroke={secondary} strokeWidth="0.6" />;
      })}
    </g>
  );
}

function Earrings({ id }: { id: string }) {
  const item = getWardrobeItem(id);
  if (!item) return null;
  const { color, secondary, variant } = item;

  if (variant === 'hoops') {
    return (
      <g stroke={color} strokeWidth="2.8" fill="none">
        <circle cx="141" cy="251" r="10" />
        <circle cx="299" cy="251" r="10" />
      </g>
    );
  }
  if (variant === 'drops') {
    return (
      <g>
        <circle cx="142" cy="245" r="2.4" fill={secondary} />
        <path d="M142 249 L136 270 L142 282 L148 270Z" fill={color} opacity="0.9" />
        <circle cx="298" cy="245" r="2.4" fill={secondary} />
        <path d="M298 249 L292 270 L298 282 L304 270Z" fill={color} opacity="0.9" />
      </g>
    );
  }
  if (variant === 'stars') {
    return (
      <g>
        <Star x={141} y={253} size={8} color={color} />
        <Star x={299} y={253} size={8} color={color} />
      </g>
    );
  }
  return (
    <g>
      <circle cx="141" cy="252" r="4.5" fill={color} stroke={secondary} strokeWidth="0.7" />
      <circle cx="299" cy="252" r="4.5" fill={color} stroke={secondary} strokeWidth="0.7" />
    </g>
  );
}

function Bag({ id }: { id: string }) {
  const item = getWardrobeItem(id);
  if (!item) return null;
  const { color, secondary, variant } = item;

  if (variant === 'tote') {
    return (
      <g>
        <path d="M313 602 C329 600 340 610 341 627 L338 680 C321 688 303 685 295 676 L296 625 C296 610 302 604 313 602Z" fill={color} />
        <path d="M303 606 C303 590 319 585 326 598" stroke={secondary} strokeWidth="3" fill="none" />
      </g>
    );
  }
  if (variant === 'box') {
    return (
      <g>
        <rect x="298" y="620" width="43" height="35" rx="5" fill={color} />
        <rect x="298" y="620" width="43" height="9" rx="4" fill={secondary} />
        <circle cx="319.5" cy="640" r="3" fill={secondary} />
        <path d="M304 620 C304 607 316 602 323 611" stroke={secondary} strokeWidth="2" fill="none" />
      </g>
    );
  }
  if (variant === 'mini') {
    return (
      <g>
        <rect x="303" y="612" width="37" height="29" rx="7" fill={color} />
        <path d="M308 613 C308 595 333 593 337 611" stroke={secondary} strokeWidth="3" fill="none" />
        <rect x="317" y="624" width="9" height="7" rx="2" fill={secondary} opacity="0.8" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx="321" cy="625" rx="24" ry="12" fill={color} />
      <path d="M300 622 C306 610 336 610 342 622" stroke={secondary} strokeWidth="2" fill="none" />
      <circle cx="321" cy="615" r="2.5" fill={secondary} />
    </g>
  );
}

function Crown({ id }: { id: string }) {
  const item = getWardrobeItem(id);
  if (!item) return null;
  const { color, secondary, variant } = item;

  if (variant === 'tiara') {
    return (
      <g>
        <path d="M166 116 C190 84 250 84 274 116" stroke={color} strokeWidth="4" fill="none" />
        <path d="M178 111 L184 96 L192 110 L202 88 L212 107 L220 82 L228 107 L238 88 L248 110 L256 96 L262 111" fill="none" stroke={color} strokeWidth="2.4" />
        <circle cx="220" cy="82" r="3.4" fill={secondary} />
        <circle cx="202" cy="88" r="2.4" fill={secondary} />
        <circle cx="238" cy="88" r="2.4" fill={secondary} />
      </g>
    );
  }
  if (variant === 'floral') {
    return (
      <g>
        {[
          [171, 122, 8], [188, 108, 7], [208, 100, 6], [228, 99, 7], [249, 107, 6], [267, 120, 8],
        ].map(([x, y, r], index) => (
          <g key={index}>
            <circle cx={x} cy={y} r={r} fill={color} />
            <circle cx={x} cy={y} r={r * 0.45} fill={secondary} />
          </g>
        ))}
        <path d="M175 124 C198 114 242 114 264 124" stroke={secondary} strokeWidth="2" fill="none" opacity="0.6" />
      </g>
    );
  }
  if (variant === 'crown') {
    return (
      <g>
        <path d="M160 122 L171 72 L193 105 L210 64 L230 104 L252 73 L270 121Z" fill={color} stroke={secondary} strokeWidth="2" />
        <path d="M160 122 C188 132 252 132 280 122 L276 135 C248 145 192 145 164 135Z" fill={secondary} />
        <circle cx="210" cy="64" r="3.5" fill="#FFFFFF" />
        <circle cx="252" cy="73" r="2.6" fill="#FFFFFF" />
      </g>
    );
  }
  return null;
}

export interface CharacterProps {
  look: Look;
  treatment?: TreatmentState;
  before?: boolean;
  robeColor?: string;
  crop?: CharacterCrop;
  className?: string;
  animated?: boolean;
  muted?: boolean;
}

export default function Character({
  look,
  treatment = INITIAL_TREATMENT,
  before = false,
  robeColor = '#F4E7E2',
  crop = 'full',
  className = '',
  animated = true,
  muted = false,
}: CharacterProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const skin = getSkinTone(look.skinTone);
  const hair = getHairColor(look.hairColor);
  const style = HAIRSTYLES.find((option) => option.id === look.hairstyle)?.id ?? 'waves';
  const shadow = getMakeup(look.eyeshadow, EYESHADOWS);
  const blush = getMakeup(look.blush, BLUSHES);
  const lipstick = getMakeup(look.lipstick, LIPSTICKS);
  const eyeliner = EYELINERS.find((option) => option.id === look.eyeliner) ?? EYELINERS[0];
  const mascara = MASCARAS.find((option) => option.id === look.mascara) ?? MASCARAS[0];
  const detail = FACE_DETAILS.find((option) => option.id === look.faceDetail) ?? FACE_DETAILS[0];
  const mask = MASKS.find((option) => option.id === treatment.face.maskId) ?? MASKS[0];

  const wetness = before ? 0.35 : Math.max(0, (treatment.hair.wet / 100) * (1 - treatment.hair.dry / 100));
  const latherBase = Math.max(treatment.hair.shampoo, treatment.hair.massage);
  const lather = before ? 0 : Math.min(1, (latherBase / 100) * (1 - (treatment.hair.rinse / 100) * 0.96));
  const dryness = before ? 0 : treatment.hair.dry / 100;
  const smoothness = before ? 0 : treatment.hair.condition / 100;
  const tangles = before ? 0.85 : Math.max(0, 1 - treatment.hair.comb / 100);
  const maskOpacity = before
    ? 0
    : Math.min(1, (treatment.face.mask / 100) * (1 - (treatment.face.maskRinse / 100) * 0.98));
  const grime = before ? 0.7 : Math.max(0, 1 - treatment.face.cleanse / 100);
  const texture = before ? 0.55 : Math.max(0, 1 - treatment.face.scrub / 100);
  const glow = before ? 0 : treatment.face.moisturize / 100;
  const showMakeup = !before;
  const hasBody = look.outfitType === 'dress' ? Boolean(look.dress) : Boolean(look.top && look.skirt);
  const showRobe = before || !hasBody;
  const isFaceCrop = crop === 'head' || crop === 'bust';
  const removed = before ? [] : treatment.face.removedBlemishes;

  const hairGradId = `hair-${uid}`;
  const hairShineId = `hair-shine-${uid}`;
  const faceGradId = `face-${uid}`;
  const skinGradId = `skin-${uid}`;
  const shadowFilterId = `soft-${uid}`;
  const glowId = `glow-${uid}`;
  const faceClipId = `face-clip-${uid}`;
  const dressShadeId = `dress-${uid}`;
  const bodyGradId = `body-${uid}`;

  return (
    <svg
      viewBox={viewBoxFor(crop)}
      className={`character-svg ${animated ? 'character-breathe' : ''} ${className}`}
      role="img"
      aria-label={before ? 'Clienta antes de la transformación' : 'Clienta con su nuevo look'}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={hairGradId} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={hair.light} />
          <stop offset="38%" stopColor={hair.hex} />
          <stop offset="100%" stopColor={hair.dark} />
        </linearGradient>
        <linearGradient id={hairShineId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={faceGradId} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor={skin.light} />
          <stop offset="62%" stopColor={skin.hex} />
          <stop offset="100%" stopColor={skin.shade} />
        </radialGradient>
        <linearGradient id={skinGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={skin.light} />
          <stop offset="55%" stopColor={skin.hex} />
          <stop offset="100%" stopColor={skin.shade} />
        </linearGradient>
        <linearGradient id={bodyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skin.hex} />
          <stop offset="100%" stopColor={skin.shade} />
        </linearGradient>
        <linearGradient id={dressShadeId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="45%" r="58%">
          <stop offset="0%" stopColor="#FFF2D7" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFF2D7" stopOpacity="0" />
        </radialGradient>
        <filter id={shadowFilterId} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <clipPath id={faceClipId}>
          <path d="M220 122 C182 122 150 150 146 200 C142 247 158 291 184 316 C198 330 242 330 256 316 C282 291 298 247 294 200 C290 150 258 122 220 122Z" />
        </clipPath>
        {layeredBlur(`blur-${uid}`)}
      </defs>

      <g opacity={muted ? 0.88 : 1}>
        <HairBack
          style={style}
          fill={`url(#${hairGradId})`}
          veil={!before && look.crown === 'crown-veil'}
          veilColor={getWardrobeItem('crown-veil')?.color ?? '#F4EBE1'}
        />
        {!before && look.crown === 'crown-veil' ? (
          <path
            d="M160 108 C120 180 112 300 124 448 C132 562 156 660 220 704 C284 660 308 562 316 448 C328 300 320 180 280 108"
            fill="none"
            stroke="#FFFFFF66"
            strokeWidth="1.6"
          />
        ) : null}

        {/* Legs and body */}
        <path d="M151 596 C144 670 148 758 158 832 L204 832 C211 754 212 676 209 604Z" fill={`url(#${skinGradId})`} />
        <path d="M289 596 C296 670 292 758 282 832 L236 832 C229 754 228 676 231 604Z" fill={`url(#${skinGradId})`} />
        <path d="M158 832 C166 812 188 811 204 830 C204 840 199 846 190 846 L151 844Z" fill={skin.shade} opacity="0.35" />
        <path d="M282 832 C274 812 252 811 236 830 C236 840 241 846 250 846 L289 844Z" fill={skin.shade} opacity="0.35" />
        <path d="M140 527 C132 566 139 605 155 628 L285 628 C301 605 308 566 300 527Z" fill={`url(#${bodyGradId})`} />
        <path d="M188 319 C165 329 141 349 133 384 C124 425 131 488 141 541 L299 541 C309 488 316 425 307 384 C299 349 275 329 252 319Z" fill={`url(#${bodyGradId})`} />
        <path d="M194 309 L246 309 L249 353 C238 370 202 370 191 353Z" fill={`url(#${skinGradId})`} />
        <path d="M194 309 L246 309 L246 323 C228 333 212 333 194 323Z" fill={skin.shade} opacity="0.18" />
        <ellipse cx="146" cy="232" rx="11" ry="17" fill={skin.hex} />
        <ellipse cx="294" cy="232" rx="11" ry="17" fill={skin.hex} />
        <path d="M220 122 C182 122 150 150 146 200 C142 247 158 291 184 316 C198 330 242 330 256 316 C282 291 298 247 294 200 C290 150 258 122 220 122Z" fill={`url(#${faceGradId})`} />
        <path d="M220 122 C182 122 150 150 146 200 C170 172 196 158 220 158 C244 158 270 172 294 200 C290 150 258 122 220 122Z" fill="#FFFFFF18" />
        <path d="M220 300 C231 300 243 309 251 316 C241 327 231 330 220 330 C209 330 199 327 189 316 C197 309 209 300 220 300Z" fill={skin.shade} opacity="0.12" />
        <path d="M220 604 L220 620" stroke={skin.shade} strokeWidth="1" opacity="0.35" />

        {/* Outfit */}
        {showRobe ? <Robe color={robeColor} /> : null}
        {!before && !showRobe && look.outfitType === 'dress' && look.dress ? <Dress id={look.dress} /> : null}
        {!before && !showRobe && look.outfitType === 'separates' ? (
          <>
            {look.skirt ? <Skirt id={look.skirt} /> : null}
            {look.top ? <Top id={look.top} /> : null}
          </>
        ) : null}
        {!before && look.shoes ? <Shoes id={look.shoes} /> : null}

        {/* Arms and hands */}
        <path d="M145 380 C118 427 108 508 113 577 C115 609 122 632 132 651" fill="none" stroke={`url(#${skinGradId})`} strokeWidth="31" strokeLinecap="round" />
        <path d="M295 380 C322 427 332 508 327 577 C325 609 318 632 308 651" fill="none" stroke={`url(#${skinGradId})`} strokeWidth="31" strokeLinecap="round" />
        <path d="M145 380 C126 408 119 450 122 495" fill="none" stroke="#FFFFFF22" strokeWidth="3" />
        <path d="M295 380 C314 408 321 450 318 495" fill="none" stroke="#FFFFFF22" strokeWidth="3" />
        <ellipse cx="131" cy="655" rx="14" ry="19" fill={skin.hex} transform="rotate(12 131 655)" />
        <ellipse cx="309" cy="655" rx="14" ry="19" fill={skin.hex} transform="rotate(-12 309 655)" />

        {!before && look.necklace ? <Necklace id={look.necklace} /> : null}

        {/* Face details */}
        <ellipse cx="166" cy="268" rx="26" ry="15" fill="#E39A9A" opacity={blush ? 0.06 : 0.035} filter={`url(#blur-${uid})`} />
        <ellipse cx="274" cy="268" rx="26" ry="15" fill="#E39A9A" opacity={blush ? 0.06 : 0.035} filter={`url(#blur-${uid})`} />
        {showMakeup && blush ? (
          <>
            <ellipse cx="169" cy="270" rx="23" ry="12" fill={blush.color} opacity="0.48" filter={`url(#blur-${uid})`} />
            <ellipse cx="271" cy="270" rx="23" ry="12" fill={blush.color} opacity="0.48" filter={`url(#blur-${uid})`} />
          </>
        ) : null}

        {showMakeup && shadow ? (
          <g filter={`url(#blur-${uid})`} opacity="0.82">
            <path d="M153 218 Q181 194 211 216 Q184 210 153 225Z" fill={shadow.color} />
            <path d="M229 216 Q259 194 287 218 Q256 210 229 225Z" fill={shadow.color} />
            <path d="M164 216 Q184 202 204 216" stroke="#FFFFFF55" strokeWidth="2" fill="none" />
            <path d="M236 216 Q256 202 276 216" stroke="#FFFFFF55" strokeWidth="2" fill="none" />
          </g>
        ) : null}

        <path d="M159 197 Q181 186 205 193" stroke="#6B4A3F" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M235 193 Q259 186 281 197" stroke="#6B4A3F" strokeWidth="4" strokeLinecap="round" fill="none" />

        <g>
          <path d="M160 223 Q181 207 205 221 Q184 237 160 223Z" fill="#FFF9F6" />
          <path d="M235 221 Q259 207 280 223 Q256 237 235 221Z" fill="#FFF9F6" />
          <circle cx="183" cy="222" r="8.7" fill="#704B3D" />
          <circle cx="257" cy="222" r="8.7" fill="#704B3D" />
          <circle cx="183" cy="222" r="3.8" fill="#2C1B19" />
          <circle cx="257" cy="222" r="3.8" fill="#2C1B19" />
          <circle cx="185.5" cy="219.5" r="2" fill="#FFFFFF" />
          <circle cx="259.5" cy="219.5" r="2" fill="#FFFFFF" />
          <path d="M158 223 Q181 206 207 220" stroke="#3B2525" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M233 220 Q259 206 282 223" stroke="#3B2525" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M173 230 Q182 233 193 229" stroke="#C98886" strokeWidth="1" fill="none" opacity="0.6" />
          <path d="M247 229 Q258 233 267 230" stroke="#C98886" strokeWidth="1" fill="none" opacity="0.6" />
        </g>

        {showMakeup && eyeliner.type !== 'none' ? (
          <g fill="none" stroke={eyeliner.color} strokeLinecap="round">
            <path d="M158 221 Q182 206 207 219" strokeWidth={eyeliner.type === 'fine' ? 2.5 : 4.2} />
            <path d="M233 219 Q258 206 282 221" strokeWidth={eyeliner.type === 'fine' ? 2.5 : 4.2} />
            {eyeliner.type === 'wing' || eyeliner.type === 'graphic' ? (
              <>
                <path d="M157 221 L143 211" strokeWidth="3" />
                <path d="M283 221 L297 211" strokeWidth="3" />
              </>
            ) : null}
            {eyeliner.type === 'graphic' ? (
              <>
                <path d="M168 211 L174 204" strokeWidth="2.4" />
                <path d="M272 211 L266 204" strokeWidth="2.4" />
              </>
            ) : null}
            {eyeliner.type === 'smoke' ? (
              <>
                <path d="M157 226 Q179 238 207 224" strokeWidth="3" opacity="0.5" />
                <path d="M233 224 Q261 238 283 226" strokeWidth="3" opacity="0.5" />
              </>
            ) : null}
          </g>
        ) : null}

        {showMakeup && mascara.type !== 'none' ? (
          <g stroke="#2B1B1B" strokeLinecap="round" fill="none">
            <path d="M158 219 L150 210" strokeWidth={mascara.type === 'drama' ? 2.8 : 2} />
            <path d="M163 214 L158 204" strokeWidth={mascara.type === 'drama' ? 2.5 : 1.8} />
            <path d="M282 219 L290 210" strokeWidth={mascara.type === 'drama' ? 2.8 : 2} />
            <path d="M277 214 L282 204" strokeWidth={mascara.type === 'drama' ? 2.5 : 1.8} />
            {mascara.type === 'volume' || mascara.type === 'drama' ? (
              <>
                <path d="M174 233 L172 241" strokeWidth="1.5" />
                <path d="M184 235 L184 244" strokeWidth="1.5" />
                <path d="M194 233 L196 241" strokeWidth="1.5" />
                <path d="M246 233 L244 241" strokeWidth="1.5" />
                <path d="M256 235 L256 244" strokeWidth="1.5" />
                <path d="M266 233 L268 241" strokeWidth="1.5" />
              </>
            ) : null}
          </g>
        ) : null}

        <path d="M220 242 C217 254 215 260 221 263 C225 265 230 262 232 259" stroke={skin.shade} strokeWidth="1.7" fill="none" strokeLinecap="round" opacity="0.62" />
        <path d="M215 247 C217 250 219 250 221 249" stroke="#FFFFFF77" strokeWidth="1.4" fill="none" />

        <g>
          <path
            d="M201 285 C208 278 213 281 220 284 C227 281 232 278 239 285 C233 291 227 293 220 293 C213 293 207 291 201 285Z"
            fill={showMakeup && lipstick ? lipstick.color : '#C4837F'}
            opacity={showMakeup && lipstick ? 1 : 0.82}
          />
          <path
            d="M201 286 C208 294 213 297 220 298 C227 297 232 294 239 286 C236 302 227 308 220 308 C213 308 204 302 201 286Z"
            fill={showMakeup && lipstick ? lipstick.color : '#C4837F'}
            opacity={showMakeup && lipstick ? 0.96 : 0.76}
          />
          <path d="M206 292 C214 296 226 296 234 292" stroke="#7D3B43" strokeWidth="0.9" fill="none" opacity="0.55" />
          {showMakeup && lipstick && look.lipFinish === 'gloss' ? (
            <>
              <ellipse cx="214" cy="295" rx="5" ry="2" fill="#FFFFFFAA" />
              <ellipse cx="220" cy="303" rx="6" ry="2.2" fill="#FFFFFF66" />
            </>
          ) : null}
        </g>

        {showMakeup && detail.id === 'freckles' ? (
          <g fill={detail.color} opacity="0.72">
            {FRECKLES.map(([x, y, r], index) => (
              <circle key={index} cx={x} cy={y} r={r} />
            ))}
          </g>
        ) : null}
        {showMakeup && detail.id === 'glitter' ? (
          <g>
            {GLITTER.map(([x, y], index) => (
              <Star key={index} x={x} y={y} size={index % 2 ? 4 : 3} color={detail.color} />
            ))}
          </g>
        ) : null}
        {showMakeup && detail.id === 'gems' ? (
          <g fill={detail.color} stroke="#FFFFFF" strokeWidth="0.6">
            <path d="M181 270 L186 264 L191 270 L186 277Z" />
            <path d="M249 270 L254 264 L259 270 L254 277Z" />
            <path d="M193 249 L196 246 L199 249 L196 253Z" />
            <path d="M241 249 L244 246 L247 249 L244 253Z" />
          </g>
        ) : null}
        {showMakeup && detail.id === 'beauty' ? (
          <circle cx="252" cy="285" r="2.2" fill={detail.color} />
        ) : null}

        {grime > 0.02 ? (
          <g clipPath={`url(#${faceClipId})`} opacity={Math.min(0.5, grime * 0.5)}>
            <ellipse cx="174" cy="256" rx="17" ry="10" fill="#9E735C" opacity="0.75" filter={`url(#blur-${uid})`} />
            <ellipse cx="267" cy="271" rx="15" ry="9" fill="#9E735C" opacity="0.65" filter={`url(#blur-${uid})`} />
            <ellipse cx="219" cy="171" rx="22" ry="8" fill="#A47C64" opacity="0.55" filter={`url(#blur-${uid})`} />
            <circle cx="187" cy="286" r="2" fill="#76513F" />
            <circle cx="258" cy="243" r="1.7" fill="#76513F" />
            <circle cx="232" cy="181" r="1.5" fill="#76513F" />
          </g>
        ) : null}

        {texture > 0.02 ? (
          <g clipPath={`url(#${faceClipId})`} opacity={Math.min(0.38, texture * 0.38)}>
            <ellipse cx="195" cy="242" rx="9" ry="6" fill="#F5D9C8" />
            <ellipse cx="246" cy="253" rx="8" ry="5" fill="#F5D9C8" />
            <ellipse cx="226" cy="295" rx="10" ry="5" fill="#F0CDB9" opacity="0.8" />
            <ellipse cx="171" cy="220" rx="6" ry="9" fill="#F5D9C8" opacity="0.7" />
          </g>
        ) : null}

        {BLEMISH_POINTS.map((point) => {
          if (removed.includes(point.id)) return null;
          const x = point.x * 440;
          const y = point.y * 860;
          return (
            <g key={point.id}>
              <circle cx={x} cy={y} r={point.size + 2.7} fill="#D98787" opacity="0.2" filter={`url(#blur-${uid})`} />
              <circle cx={x} cy={y} r={point.size} fill="#D77C7C" opacity="0.8" />
              <circle cx={x - 1.2} cy={y - 1.2} r={point.size * 0.32} fill="#F8D6D2" opacity="0.9" />
            </g>
          );
        })}

        {maskOpacity > 0.01 ? (
          <g clipPath={`url(#${faceClipId})`} opacity={maskOpacity}>
            <path
              d="M220 124 C186 124 156 151 151 199 C146 248 163 295 187 318 C200 330 240 330 253 318 C277 295 294 248 289 199 C284 151 254 124 220 124Z"
              fill={mask.color}
              opacity="0.92"
            />
            <ellipse cx="220" cy="178" rx="60" ry="28" fill={mask.glow} opacity="0.28" />
            <ellipse cx="176" cy="260" rx="23" ry="14" fill={mask.glow} opacity="0.22" />
            <ellipse cx="264" cy="260" rx="23" ry="14" fill={mask.glow} opacity="0.22" />
            <circle cx="192" cy="175" r="3" fill="#FFFFFF55" />
            <circle cx="252" cy="291" r="2.5" fill="#FFFFFF55" />
            <circle cx="237" cy="210" r="2" fill="#FFFFFF44" />
            <circle cx="175" cy="227" r="2.2" fill="#FFFFFF44" />
          </g>
        ) : null}

        {glow > 0.01 ? (
          <ellipse
            cx="220"
            cy="230"
            rx="92"
            ry="118"
            fill={`url(#${glowId})`}
            opacity={glow * 0.6}
            clipPath={`url(#${faceClipId})`}
          />
        ) : null}

        {/* Hair front and accessories */}
        <HairFront style={style} fill={`url(#${hairGradId})`} shine={`url(#${hairShineId})`} />

        {!before && look.earrings ? <Earrings id={look.earrings} /> : null}
        {!before && look.crown ? <Crown id={look.crown} /> : null}
        {!before && look.bag ? <Bag id={look.bag} /> : null}

        {/* Hair texture, wet look, foam and shine */}
        {(wetness > 0.03 || smoothness > 0.03) && (
          <g opacity={Math.max(wetness * 0.55, smoothness * 0.25)}>
            <path d={WAVES_BACK} fill="#2B1A1A" opacity={wetness * 0.35} />
            <path d={WAVES_BACK} fill="none" stroke="#FFFFFF" strokeWidth="2" opacity={wetness * 0.18} />
            <path d="M130 260 C118 342 116 448 132 548" stroke="#FFFFFF" strokeWidth="3" fill="none" opacity={smoothness * 0.35} strokeLinecap="round" />
            <path d="M310 260 C322 342 324 448 308 548" stroke="#FFFFFF" strokeWidth="3" fill="none" opacity={smoothness * 0.35} strokeLinecap="round" />
          </g>
        )}

        {tangles > 0.02 && !isFaceCrop ? (
          <g opacity={Math.min(0.7, tangles * 0.7)} stroke={hair.dark} strokeWidth="1.3" fill="none">
            <path d="M116 328 C105 342 119 354 108 370 C99 383 109 392 103 404" />
            <path d="M325 338 C337 350 323 363 334 378 C343 390 333 399 339 411" />
            <path d="M126 470 C114 484 126 496 116 510" />
            <path d="M315 480 C327 494 315 506 325 520" />
          </g>
        ) : null}

        {dryness > 0.05 ? (
          <g opacity={dryness * 0.5} stroke="#FFFFFF" strokeLinecap="round" fill="none">
            <path d="M148 197 C188 163 250 163 293 199" strokeWidth="2.5" opacity="0.6" />
            <path d="M126 292 C111 364 113 452 128 528" strokeWidth="2.2" />
            <path d="M314 292 C329 364 327 452 312 528" strokeWidth="2.2" />
          </g>
        ) : null}

        {lather > 0.02 ? (
          <g opacity={Math.min(0.92, lather)}>
            {BUBBLES.map(([cx, cy, r], index) => (
              <g key={index}>
                <circle cx={cx} cy={cy} r={r} fill="#FFFFFFCC" />
                <circle cx={cx - r * 0.28} cy={cy - r * 0.28} r={r * 0.32} fill="#FFFFFF" />
                <circle cx={cx + r * 0.22} cy={cy + r * 0.24} r={r * 0.18} fill="#F7DCE4" />
              </g>
            ))}
          </g>
        ) : null}
      </g>
    </svg>
  );
}

function viewBoxFor(crop: CharacterCrop) {
  return VIEW_BOXES[crop];
}

export const DEFAULT_CHARACTER_LOOK: Look = {
  ...BASE_LOOK,
  skinTone: 'ivory',
  hairColor: 'chestnut',
  hairstyle: 'waves',
};
