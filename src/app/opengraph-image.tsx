import { ImageResponse } from "next/og";

export const alt =
  "commutrivia — 5-Stop & 10-Stop Express Transit Trivia Sprints";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const LINES = [
  { code: "L1", name: "General", color: "#2563EB" },
  { code: "L2", name: "Music", color: "#7C3AED" },
  { code: "L3", name: "Math", color: "#D97706" },
  { code: "L4", name: "Science", color: "#059669" },
  { code: "L5", name: "History", color: "#DC2626" },
  { code: "L6", name: "Movies", color: "#4F46E5" },
  { code: "ID", name: "Indo Pop", color: "#DB2777" },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F6F4EE",
          padding: "48px 56px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {/* Top Metro Card Container */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#FFFFFF",
            borderRadius: "36px",
            border: "3px solid #DCD7CA",
            overflow: "hidden",
            boxShadow: "0 18px 40px rgba(19, 24, 34, 0.08)",
          }}
        >
          {/* 6-Line Top Color Bar */}
          <div style={{ display: "flex", width: "100%", height: "14px" }}>
            {LINES.map((l) => (
              <div
                key={l.code}
                style={{
                  flex: 1,
                  height: "100%",
                  backgroundColor: l.color,
                }}
              />
            ))}
          </div>

          {/* Main Content */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "36px 56px 28px 56px",
              gap: "18px",
            }}
          >
            {/* Brand Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "16px" }}
              >
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "16px",
                    backgroundColor: "#131822",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    width="38"
                    height="38"
                    viewBox="0 0 32 32"
                    fill="none"
                  >
                    <path
                      d="M6 21H14.5L20 11H26"
                      stroke="#D97706"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M6 11H13L18.5 21H26"
                      stroke="#38BDF8"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="7" cy="11" r="2.4" fill="#FFFFFF" />
                    <circle cx="7" cy="21" r="2.4" fill="#FFFFFF" />
                    <circle cx="25" cy="11" r="2.4" fill="#FFFFFF" />
                    <circle cx="25" cy="21" r="2.4" fill="#FFFFFF" />
                  </svg>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span
                    style={{
                      fontSize: "34px",
                      fontWeight: 900,
                      color: "#131822",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    commutrivia
                  </span>
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#4E5768",
                      letterSpacing: "0.14em",
                    }}
                  >
                    EXPRESS TRANSIT TRIVIA • ID / EN
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "#131822",
                  color: "#F6F4EE",
                  padding: "10px 20px",
                  borderRadius: "999px",
                  fontSize: "16px",
                  fontWeight: 800,
                }}
              >
                SOLO SPRINT & LIVE 1V1
              </div>
            </div>

            {/* Hero Headline */}
            <div
              style={{
                fontSize: "58px",
                fontWeight: 900,
                color: "#131822",
                lineHeight: 1.08,
                letterSpacing: "-0.035em",
                marginTop: "10px",
              }}
            >
              Beat the 12-second station clock across 5 or 10 stops.
            </div>

            <div
              style={{
                fontSize: "24px",
                fontWeight: 600,
                color: "#4E5768",
              }}
            >
              Zero login wall • Offline tunnel play • Bilingual Bahasa Indonesia
              & English
            </div>
          </div>

          {/* Bottom Transit Line Pills Footer */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#F2EFE7",
              borderTop: "2px dashed #DCD7CA",
              padding: "22px 56px",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {LINES.map((line) => (
                <div
                  key={line.code}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    backgroundColor: "#FFFFFF",
                    border: `2px solid ${line.color}`,
                    borderRadius: "12px",
                    padding: "7px 12px",
                    fontSize: "15px",
                    fontWeight: 800,
                    color: "#131822",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: line.color,
                      color: "#FFFFFF",
                      borderRadius: "6px",
                      padding: "2px 7px",
                      fontSize: "13px",
                      fontWeight: 900,
                    }}
                  >
                    {line.code}
                  </span>
                  <span>{line.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
