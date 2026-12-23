import React from "react";
import {
  View as V,
  Image,
  Pressable as P,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { T, Card, Btn, row, gray, Icon, line } from "./ui";
const slides = [
  [
    "구독 통합 관리",
    "흩어진 구독,",
    "한곳에 모아요.",
    "이용 중인 서비스와 매달 나가는 구독료를\n한눈에 확인하세요.",
  ],
  [
    "결제 일정 및 알림",
    "결제일 전에,",
    "미리 알려드려요.",
    "예정된 자동결제를 놓치지 않도록\n원하는 시점에 알림을 받아보세요.",
  ],
  [
    "OTT 콘텐츠 탐색",
    "보고 싶은 콘텐츠,",
    "더 쉽게 찾아요.",
    "내가 구독 중인 OTT를 바탕으로\n취향에 맞는 콘텐츠를 만나보세요.",
  ],
];
const accent = "#3867F3";
export function Intro({
  index,
  move,
  login,
}: {
  index: number;
  move: (i: number) => void;
  login: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const compact = width < 360 || height < 740;
  const [cat, title, em, desc] = slides[index];

  const start = React.useRef([0, 0]);
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        padding: compact ? 16 : 24,
        paddingTop: compact ? 12 : 36,
        justifyContent: "space-between",
        gap: compact ? 16 : 28,
      }}
      onTouchStart={(e) =>
        (start.current = [e.nativeEvent.pageX, e.nativeEvent.pageY])
      }
      onTouchEnd={(e) => {
        const dx = e.nativeEvent.pageX - start.current[0];
        if (
          Math.abs(dx) >
          Math.max(45, Math.abs(e.nativeEvent.pageY - start.current[1]) * 1.5)
        )
          move(Math.min(2, Math.max(0, index + (dx < 0 ? 1 : -1))));
      }}
    >
      <V style={{ gap: 9 }}>
        <T c={accent} w={700}>
          {cat}
        </T>
        <V>
          <T n={compact ? 25 : 30} w={700}>
            {title}
          </T>
          <T n={compact ? 25 : 30} w={700} c={accent}>
            {em}
          </T>
        </V>
        <T c={gray}>{desc}</T>
      </V>
      <V style={{ minHeight: 380, justifyContent: "center" }}>
        <V
          style={{
            position: "absolute",
            top: 25,
            left: 8,
            width: "88%",
            height: 180,
            borderRadius: 22,
            backgroundColor: "#D7E4FF",
            transform: [{ rotate: "-10deg" }],
          }}
        />
        {index === 0 ? (
          <>
            <Card
              s={{
                marginHorizontal: 14,
                borderRadius: 22,
                transform: [{ rotate: "-2deg" }],
                gap: 9,
                paddingBottom: 32,
              }}
            >
              <V style={row}>
                <T w={700}>이번 달 구독료</T>
                <T n={11} c={gray}>
                  12월
                </T>
              </V>
              <T n={38} w={700}>
                38,300 원
              </T>
              <V style={row}>
                {[accent, "#81a5ff", "#d6e2ff"].map((c, i) => (
                  <V
                    key={c}
                    style={{
                      flex: i === 2 ? 2 : 3,
                      height: 10,
                      borderRadius: 6,
                      backgroundColor: c,
                    }}
                  />
                ))}
              </V>
              <T n={11} c={gray}>
                OTT　　 음악　　 콘텐츠
              </T>
            </Card>
            <T
              w={700}
              c="white"
              n={12}
              s={{
                backgroundColor: accent,
                alignSelf: "flex-end",
                padding: 10,
                borderRadius: 12,
                marginTop: -39,
                transform: [{ rotate: "3deg" }],
              }}
            >
              구독 3개 이용 중
            </T>
            <Card s={{ borderRadius: 22 }}>
              <V style={row}>
                <T w={700}>내 구독</T>
                <T c={gray} n={11}>
                  금액
                </T>
              </V>
              {["영상 스트리밍", "음악 스트리밍", "콘텐츠 멤버십"].map(
                (v, i) => (
                  <V
                    key={v}
                    style={[
                      row,
                      {
                        height: 52,
                        borderColor: line,
                        borderTopWidth: i ? 1 : 0,
                      },
                    ]}
                  >
                    <Icon
                      name={(["play", "music-2", "sparkle"] as const)[i]}
                      color={["#c54f42", "#418d70", "#6576cd"][i]}
                    />
                    <V style={{ flex: 1 }}>
                      <T w={700}>{v}</T>
                      <T n={11} c={gray}>
                        매월 {[8, 15, 24][i]}일
                      </T>
                    </V>
                    <T w={700}>{["13,500", "14,900", "9,900"][i]}원</T>
                  </V>
                ),
              )}
            </Card>
          </>
        ) : index === 1 ? (
          <>
            <Card
              s={{
                borderRadius: 22,
                marginHorizontal: 17,
                transform: [{ rotate: "-10deg" }],
                paddingBottom: 30,
              }}
            >
              <T n={16} w={700}>
                12월 결제 일정
              </T>
              <V style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {[
                  ..."일월화수목금토",
                  29,
                  30,
                  ...Array.from({ length: 26 }, (_, i) => i + 1),
                ].map((d, i) => (
                  <T
                    key={i}
                    n={12}
                    c={d === 24 ? "white" : i < 9 ? gray : undefined}
                    s={{
                      width: "14.28%",
                      lineHeight: 33,
                      textAlign: "center",
                      borderRadius: 10,
                      backgroundColor: d === 24 ? accent : "white",
                    }}
                  >
                    {d}
                  </T>
                ))}
              </V>
            </Card>
            <T
              n={12}
              w={700}
              c="white"
              s={{
                alignSelf: "flex-end",
                padding: 9,
                borderRadius: 12,
                backgroundColor: accent,
                marginTop: -28,
              }}
            >
              D-1 결제 예정
            </T>
            <Card s={{ borderRadius: 22, gap: 16 }}>
              <V style={row}>
                <Icon name="bell" color={accent} />
                <V style={{ flex: 1 }}>
                  <T w={700} n={16}>
                    내일 결제 예정이에요
                  </T>
                  <T n={11} c={gray}>
                    12월 24일 · 알림
                  </T>
                </V>
              </V>
              <V
                style={[
                  row,
                  { borderTopWidth: 1, borderColor: line, paddingTop: 12 },
                ]}
              >
                <Icon name="sparkle" color={accent} />
                <V style={{ flex: 1 }}>
                  <T w={700}>콘텐츠 멤버십</T>
                  <T c={gray} n={11}>
                    자동결제
                  </T>
                </V>
                <T w={700}>9,900원</T>
              </V>
            </Card>
          </>
        ) : (
          <>
            <Card s={{ borderRadius: 22, gap: 8, marginBottom: 16 }}>
              <T n={18} w={700}>
                오늘 뭐 볼까요?
              </T>
              <T n={11} c={gray}>
                내 구독에서 볼 수 있는 콘텐츠 탐색
              </T>
              <V style={row}>
                {[
                  require("../assets/cute.jpg"),
                  require("../assets/haikyu.jpg"),
                ].map((img, i) => (
                  <V key={i} style={{ flex: 1, gap: 10 }}>
                    <Image
                      source={img}
                      style={{
                        width: "100%",
                        height: compact ? 148 : 183,
                        borderRadius: 14,
                      }}
                    />
                    <T n={11} w={700}>
                      {i ? "하이큐!" : "뭔가 작고 귀여운 녀석"}{" "}
                      <T n={10} c="green">
                        시청 가능
                      </T>
                    </T>
                  </V>
                ))}
              </V>
            </Card>
            <Card s={row}>
              <Icon name="star" color={accent} />
              <V style={{ flex: 1 }}>
                <T w={700}>내 구독으로 바로 즐길 수 있어요</T>
                <T n={11} c={gray}>
                  내 구독 일정&추천 보러가기
                </T>
              </V>
              <Icon name="chevron-right" color={accent} />
            </Card>
          </>
        )}
      </V>
      <V style={{ gap: 25 }}>
        <V style={[row, { justifyContent: "center", gap: 4 }]}>
          {slides.map(([id], i) => (
            <V
              key={id}
              style={{
                width: index === i ? 20 : 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: index === i ? accent : "#BFC7D7",
              }}
            />
          ))}
        </V>
        <P
          onPress={() => (index === 2 ? login() : move(index + 1))}
          style={{
            height: 60,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 16,
            backgroundColor: accent,
          }}
        >
          <T w={700} n={18} c="white">
            {index === 2 ? "MOA 시작하기" : "다음"}
          </T>
        </P>
      </V>
    </ScrollView>
  );
}
export function Login({ done }: { done: () => void }) {
  const { height } = useWindowDimensions();
  return (
    <ScrollView
      contentContainerStyle={{ alignItems: "center", paddingVertical: 15 }}
    >
      <Image
        source={require("../assets/wallet.png")}
        style={{
          width: "85%",
          maxWidth: Math.min(331, Math.max(140, height * 0.4)),
          aspectRatio: 331 / 279,
          height: undefined,
        }}
      />
      <T
        n={30}
        w={700}
        s={{ textAlign: "center", lineHeight: 48, marginBottom: 36 }}
      >
        매달 나가는 구독료,{"\n"}
        <T c="#103bea" w={700} n={30}>
          모아
        </T>
        에서 한눈에
      </T>
      {(["naver", "kakao", "google"] as const).map((id, i) => (
        <P
          key={id}
          onPress={done}
          style={[
            row,
            {
              backgroundColor: ["#46B95F", "#FEE500", "white"][i],
              height: 46,
              width: "82%",
              maxWidth: 318,
              marginBottom: 12,
              justifyContent: "center",
              borderRadius: 8,
              borderWidth: i === 2 ? 1 : 0,
              borderColor: "#AFB6C1",
            },
          ]}
        >
          <Icon name={id} size={22} />
          <T w={700} c={i ? "#191919" : "white"}>
            {["네이버", "카카오", "Google"][i]}로 계속하기
          </T>
        </P>
      ))}
    </ScrollView>
  );
}
