// 화면에서 쓰는 작은 선 아이콘 모음 (SVG)
type IconProps = { className?: string; strokeWidth?: number };

const base = (className = "h-6 w-6", strokeWidth = 2) => ({
  className,
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
});

export function ChevronLeftIcon({ className, strokeWidth }: IconProps) {
  return (
    <svg {...base(className, strokeWidth)}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function ChevronRightIcon({ className, strokeWidth }: IconProps) {
  return (
    <svg {...base(className, strokeWidth)}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function CheckIcon({ className, strokeWidth }: IconProps) {
  return (
    <svg {...base(className, strokeWidth)}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function HomeIcon({ className, filled }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(className, 1.8)} fill={filled ? "currentColor" : "none"}>
      <path d="M4 10.5L12 4l8 6.5V19a1 1 0 01-1 1h-4.5v-5.5h-5V20H5a1 1 0 01-1-1v-8.5z" />
    </svg>
  );
}

export function ChatIcon({ className, filled }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(className, 1.8)} fill={filled ? "currentColor" : "none"}>
      <path d="M12 4c4.7 0 8.5 3.2 8.5 7.2s-3.8 7.2-8.5 7.2c-.9 0-1.8-.1-2.6-.3L5 20l1.1-3.6C4.5 15 3.5 13.2 3.5 11.2 3.5 7.2 7.3 4 12 4z" />
      {!filled && (
        <>
          <circle cx="8.5" cy="11.2" r=".6" fill="currentColor" />
          <circle cx="12" cy="11.2" r=".6" fill="currentColor" />
          <circle cx="15.5" cy="11.2" r=".6" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function UserIcon({ className, filled }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(className, 1.8)} fill={filled ? "currentColor" : "none"}>
      <circle cx="12" cy="8" r="3.8" />
      <path d="M4.5 20c.8-3.8 3.9-6 7.5-6s6.7 2.2 7.5 6" />
    </svg>
  );
}

export function SendIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <path d="M20 4L9.5 14.5M20 4l-6.5 16-4-5.5L4 10.5 20 4z" />
    </svg>
  );
}

export function CalendarIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </svg>
  );
}

export function InfoIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}

export function RefreshIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 2)}>
      <path d="M19.5 12a7.5 7.5 0 11-2.2-5.3M19.5 4.5v4h-4" />
    </svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 2)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 2)}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function PinIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </svg>
  );
}

export function QuestionIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.75 9.5a2.25 2.25 0 1 1 3.1 2.08c-.5.2-.85.68-.85 1.22v.45M12 16.5h.01" />
    </svg>
  );
}

export function CloseIcon({ className, strokeWidth }: IconProps) {
  return (
    <svg {...base(className, strokeWidth ?? 2)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/** 비밀번호 보기 눈 아이콘 (피그마 E2 회원가입). off면 사선 그어진 눈 = 비밀번호가 가려진 상태 */
export function EyeIcon({ className, off }: IconProps & { off?: boolean }) {
  return (
    <svg viewBox="0 0 19 17" className={className} aria-hidden="true">
      {off ? (
        <path fill="currentColor" d="M12.9646 9.01515L11.7197 7.7702C11.8456 7.09478 11.6539 6.46515 11.1444 5.88131C10.6293 5.29747 9.96246 5.06852 9.14394 5.19444L7.89899 3.9495C8.13939 3.83502 8.38552 3.74916 8.63737 3.69192C8.88922 3.63468 9.15825 3.60606 9.44444 3.60606C10.5205 3.60606 11.4335 3.98098 12.1833 4.73081C12.9332 5.48064 13.3081 6.3936 13.3081 7.4697C13.3081 7.75589 13.2795 8.02491 13.2222 8.27677C13.165 8.52862 13.0791 8.77475 12.9646 9.01515ZM15.7121 11.7197L14.4672 10.5177C15.0109 10.1056 15.4946 9.6505 15.9182 9.15253C16.3418 8.65455 16.7024 8.0936 17 7.4697C16.2845 6.02155 15.2571 4.87391 13.9177 4.02677C12.5783 3.17963 11.0872 2.7532 9.44444 2.74747C9.03232 2.74747 8.62592 2.77609 8.22525 2.83333C7.82458 2.89057 7.42963 2.97643 7.0404 3.09091L5.7096 1.7601C6.29916 1.51397 6.90017 1.33081 7.51263 1.21061C8.12508 1.0904 8.76902 1.0303 9.44444 1.0303C11.6081 1.0303 13.5342 1.62845 15.2227 2.82475C16.9113 4.02104 18.1333 5.56936 18.8889 7.4697C18.5626 8.31111 18.1305 9.09529 17.5924 9.82222C17.0544 10.5492 16.4276 11.1817 15.7121 11.7197ZM16.1414 17L12.5354 13.4369C12.0316 13.5971 11.5279 13.7145 11.0242 13.7889C10.5205 13.8633 9.99394 13.9034 9.44444 13.9091C7.28081 13.9091 5.35471 13.3109 3.66616 12.1146C1.97761 10.9183 0.755555 9.37003 0 7.4697C0.303367 6.70842 0.684007 6.00438 1.14192 5.35758C1.59983 4.71077 2.12071 4.12694 2.70455 3.60606L0.343434 1.20202L1.54545 0L17.3434 15.798L16.1414 17ZM3.90657 4.80808C3.49444 5.18013 3.11667 5.58653 2.77323 6.02727C2.4298 6.46801 2.13502 6.94882 1.88889 7.4697C2.60438 8.91212 3.63182 10.0598 4.97121 10.9126C6.31061 11.7655 7.80168 12.1919 9.44444 12.1919C9.73064 12.1919 10.0111 12.1747 10.2859 12.1404C10.5606 12.1061 10.8382 12.066 11.1187 12.0202L10.346 11.2045C10.1857 11.2446 10.034 11.2761 9.89091 11.299C9.74781 11.3219 9.59899 11.3333 9.44444 11.3333C8.36835 11.3333 7.45539 10.9584 6.70556 10.2086C5.95572 9.45875 5.58081 8.54579 5.58081 7.4697C5.58081 7.30943 5.59226 7.15774 5.61515 7.01465C5.63805 6.87155 5.66953 6.71986 5.7096 6.5596L3.90657 4.80808Z" />
      ) : (
        <path fill="currentColor" transform="translate(0 2)" d="M12.255 9.23229C13.0092 8.47805 13.3863 7.55972 13.3863 6.4773C13.3863 5.39488 13.0092 4.47655 12.255 3.72231C11.5007 2.96807 10.5824 2.59095 9.49998 2.59095C8.41756 2.59095 7.49923 2.96807 6.74498 3.72231C5.99074 4.47655 5.61362 5.39488 5.61362 6.4773C5.61362 7.55972 5.99074 8.47805 6.74498 9.23229C7.49923 9.98653 8.41756 10.3637 9.49998 10.3637C10.5824 10.3637 11.5007 9.98653 12.255 9.23229ZM7.85044 8.12684C7.39559 7.67775 7.16817 7.1279 7.16817 6.4773C7.16817 5.8267 7.39559 5.27685 7.85044 4.82776C8.30528 4.37867 8.85513 4.15124 9.49998 4.14549C10.1448 4.13973 10.6947 4.36715 11.1495 4.82776C11.6044 5.28261 11.8318 5.83245 11.8318 6.4773C11.8318 7.12215 11.6044 7.67199 11.1495 8.12684C10.6947 8.58169 10.1448 8.80911 9.49998 8.80911C8.85513 8.80911 8.30528 8.58169 7.85044 8.12684ZM3.75681 11.1927C2.02954 10.024 0.777271 8.45214 0 6.4773C0.777271 4.50246 2.02954 2.93064 3.75681 1.76186C5.48408 0.593071 7.39847 0.00579949 9.49998 4.1924e-05C11.6015 -0.00571564 13.5159 0.581556 15.2431 1.76186C16.9704 2.94216 18.2227 4.51397 19 6.4773C18.2227 8.44639 16.9704 10.0182 15.2431 11.1927C13.5159 12.3673 11.6015 12.9546 9.49998 12.9546C7.39847 12.9546 5.48408 12.3673 3.75681 11.1927ZM13.9822 9.94047C15.341 9.0826 16.3803 7.92821 17.1 6.4773C16.3803 5.02064 15.341 3.86625 13.9822 3.01413C12.6235 2.16201 11.1294 1.73307 9.49998 1.72731C7.87635 1.72731 6.38226 2.15625 5.01772 3.01413C3.65317 3.872 2.61393 5.02639 1.9 6.4773C2.61969 7.92821 3.65893 9.0826 5.01772 9.94047C6.3765 10.7984 7.87059 11.2273 9.49998 11.2273C11.1294 11.2273 12.6235 10.7984 13.9822 9.94047Z" />
      )}
    </svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function PencilIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <path d="M4 20h4L19 9l-4-4L4 16v4z" />
      <path d="M13.5 6.5l4 4" />
    </svg>
  );
}

export function ScrollIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.7)}>
      <path d="M7 4h11a2 2 0 0 1 2 2v1h-4" />
      <path d="M16 7v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1h10" />
      <path d="M7 4a2 2 0 0 0-2 2v11M9 9h4M9 12.5h4" />
    </svg>
  );
}

/** ··· 더보기 */
export function MoreIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="19" cy="12" r="1.6" />
    </svg>
  );
}

export function FolderIcon({ className = "h-5 w-5 shrink-0" }: IconProps) {
  return (
    <svg {...base(className, 1.6)}>
      <path d="M3.5 6.5a1 1 0 0 1 1-1h5l2 2.5h8a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
    </svg>
  );
}

export function PlusIcon({ className }: IconProps) {
  return (
    <svg {...base(className, 1.8)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function TrashIcon({ className = "h-5 w-5 shrink-0" }: IconProps) {
  return (
    <svg {...base(className, 1.6)}>
      <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5" />
    </svg>
  );
}
