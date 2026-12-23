import React, { useState, useEffect, useRef } from "react";
import {
  View as V,
  ScrollView,
  Pressable as P,
  Image,
  Platform,
  BackHandler,
  DeviceEventEmitter,
  KeyboardAvoidingView,
  useWindowDimensions,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { T, Icon, row, gray, blue, bg, line, border } from "./src/ui";
import {
  localDay,
  initial,
  key,
  Sub,
  emptySubscription,
  category,
} from "./src/model";
import { List, Detail } from "./src/Subscriptions";
import Edit from "./src/Edit";
import Home from "./src/Home";
import { Intro, Login } from "./src/Intro";
import Schedule from "./src/Schedule";

type Page =
  | "schedule"
  | "intro"
  | "login"
  | "home"
  | "list"
  | "detail"
  | "edit"
  | "register";
const pages = {
  schedule: ["", ""],
  intro: ["", ""],
  login: ["간편 로그인", ""],
  home: ["", ""],
  list: ["구독 목록", "등록된 구독을 검색하고 상세 정보를 관리하세요."],
  detail: ["구독 상세", "등록한 구독 정보와 결제 일정을 확인하세요."],
  register: ["구독 등록", "이용 중인 서비스를 등록하고 관리하세요."],
  edit: ["구독 수정", "기존 구독 정보를 변경하세요."],
};
export default function App() {
  const { width, height } = useWindowDimensions();
  const short = height < 500;
  const [unread, setUnread] = useState(false);
  useEffect(() => {
    const receive = () => setUnread(true);
    const read = () => setUnread(false);
    if (Platform.OS === "web") {
      window.addEventListener("moa:notification", receive);
      window.addEventListener("moa:notifications-read", read);
      return () => {
        window.removeEventListener("moa:notification", receive);
        window.removeEventListener("moa:notifications-read", read);
      };
    }
    const incoming = DeviceEventEmitter.addListener(
      "moa:notification",
      receive,
    );
    const cleared = DeviceEventEmitter.addListener(
      "moa:notifications-read",
      read,
    );
    return () => {
      incoming.remove();
      cleared.remove();
    };
  }, []);
  const [fonts, error] = useFonts({
    KR400: require("@expo-google-fonts/noto-sans-kr/400Regular/NotoSansKR_400Regular.ttf"),
    KR500: require("@expo-google-fonts/noto-sans-kr/500Medium/NotoSansKR_500Medium.ttf"),
    KR700: require("@expo-google-fonts/noto-sans-kr/700Bold/NotoSansKR_700Bold.ttf"),
  });
  const [page, go] = useState<Page>(
    Platform.OS === "web" && location.hash === "#register"
      ? "register"
      : Platform.OS === "web" && location.hash === "#list"
        ? "list"
        : Platform.OS === "web" && location.hash === "#home"
          ? "home"
          : "intro",
  );
  const [origin, setOrigin] = useState<"home" | "list" | "schedule">("home");
  const [selectedDay, chooseDay] = useState("");
  function schedule(day = localDay()) {
    chooseDay(day);
    go("schedule");
  }
  function register() {
    setOrigin(page === "list" ? "list" : "home");
    go("register");
  }
  const [slide, move] = useState(0),
    [items, set] = useState(initial),
    [id, select] = useState(0),
    [ready, load] = useState(false),
    [failed, fail] = useState(false);
  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((v) => {
        if (v) set(JSON.parse(v));
      })
      .catch(() => fail(true))
      .finally(() => load(true));
  }, []);
  function update(data: Sub[], to: Page, saved?: Sub) {
    if (saved && page === "edit" && origin === "schedule") {
      if (item.due !== saved.due) chooseDay(saved.due);
    }
    set(data);
    go(to);
    AsyncStorage.setItem(
      key,
      JSON.stringify(data.map((s) => ({ ...s, category: category(s) }))),
    )
      .then(() => fail(false))
      .catch(() => fail(true));
  }
  function open(item: Sub) {
    setOrigin(
      page === "schedule" ? "schedule" : page === "home" ? "home" : "list",
    );
    select(item.id);
    go("detail");
  }
  const item = items.find((s) => s.id === id)!;
  const back =
    page === "register" || page === "detail"
      ? origin
      : page === "edit"
        ? "detail"
        : page === "login"
          ? "intro"
          : null;
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (page === "login") move(0);
      if (back) go(back);
      else if (page === "list" || page === "schedule") go("home");
      else return false;
      return true;
    });
    return () => sub.remove();
  }, [page, origin]);
  if (!ready || (!fonts && !error)) return null;
  const intro = page === "intro",
    calendar = page === "schedule",
    nav = ["schedule", "list", "detail", "home", "register", "edit"].includes(
      page,
    ),
    home = page === "home";
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{
            flex: 1,
            width: "100%",
            maxWidth: 390,
            alignSelf: "center",
            backgroundColor: intro ? "#F8FAFD" : bg,
          }}
        >
          <V
            style={[
              row,
              {
                height: short ? 52 : 64,
                paddingHorizontal: 20,
                backgroundColor: intro ? "#F8FAFD" : "white",
                borderBottomWidth: intro ? 0 : 1,
                borderColor: line,
              },
            ]}
          >
            <Image
              source={require("./assets/moa.png")}
              style={{ width: 95, height: 34 }}
            />
            {intro ? (
              <P onPress={() => go("login")} hitSlop={12}>
                <T n={12} c={gray}>
                  건너뛰기
                </T>
              </P>
            ) : nav ? (
              <P
                accessibilityRole="button"
                accessibilityLabel={unread ? "읽지 않은 알림" : "알림"}
                onPress={() => setUnread(false)}
                style={[
                  border,
                  {
                    height: 45,
                    width: 45,
                    alignItems: "center",
                    justifyContent: "center",
                  },
                ]}
              >
                <Icon name="bell" size={23} color="#555" />
                {unread && (
                  <V
                    style={{
                      position: "absolute",
                      top: 7,
                      right: 7,
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      backgroundColor: "#F44343",
                      borderWidth: 1,
                      borderColor: "white",
                    }}
                  />
                )}
              </P>
            ) : null}
          </V>
          {failed && (
            <T c="red">
              기기 저장소에 접근할 수 없어 변경사항이 유지되지 않을 수 있습니다.
            </T>
          )}
          {page === "register" && (
            <Title label={pages.register[0]} back={() => go(origin)} />
          )}
          {intro ? (
            <Intro index={slide} move={move} login={() => go("login")} />
          ) : page === "login" ? (
            <>
              <Title
                label="간편 로그인"
                back={() => {
                  move(0);
                  go("intro");
                }}
              />
              <Login done={() => go("home")} />
            </>
          ) : (
            <ScrollView
              ref={scroll}
              key={page}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 28 }}
            >
              {!calendar && !home && page !== "register" && (
                <Title
                  label={pages[page][0]}
                  back={back ? () => go(back) : undefined}
                />
              )}
              <V
                style={{
                  paddingHorizontal:
                    width < 360 ? 12 : page === "detail" ? 26 : 20,
                  paddingTop: calendar ? 20 : home ? 16 : 0,
                  gap: calendar ? 26 : home ? 12 : 16,
                }}
              >
                {!calendar && !home && (
                  <T
                    n={page === "detail" ? 12 : 14}
                    c={gray}
                    s={{
                      marginTop:
                        page === "register" ? 4 : page === "edit" ? 8 : 16,
                      marginBottom: page === "edit" ? 0 : -8,
                    }}
                  >
                    {pages[page][1]}
                  </T>
                )}
                {calendar ? (
                  <Schedule
                    items={items}
                    selected={selectedDay}
                    choose={chooseDay}
                    open={open}
                  />
                ) : home ? (
                  <Home
                    schedule={() => schedule()}
                    list={() => go("list")}
                    register={register}
                    items={items}
                    open={open}
                  />
                ) : page === "list" ? (
                  <List register={register} items={items} open={open} />
                ) : page === "detail" ? (
                  <Detail
                    item={item}
                    edit={() => go("edit")}
                    remove={() =>
                      update(
                        items.filter((s) => s.id !== id),
                        origin === "schedule" ? "schedule" : "list",
                      )
                    }
                    schedule={() => schedule(item.due)}
                  />
                ) : page === "register" ? (
                  <Edit
                    registering
                    item={emptySubscription(items)}
                    cancel={() => go(origin)}
                    save={(s) => update([...items, s], "list")}
                  />
                ) : (
                  <Edit
                    item={item}
                    cancel={() => go("detail")}
                    save={(edited) =>
                      update(
                        items.map((s) => (s.id === id ? edited : s)),
                        "detail",
                        edited,
                      )
                    }
                  />
                )}
              </V>
            </ScrollView>
          )}
          {nav && (
            <V
              style={[
                row,
                {
                  height: short ? 56 : 72,
                  backgroundColor: "white",
                  borderTopWidth: 1,
                  borderColor: line,
                  gap: 0,
                },
              ]}
            >
              {(
                [
                  "layout-grid",
                  "clipboard-list",
                  "calendar",
                  "square-play",
                  "settings",
                ] as const
              ).map((name, i) => {
                const on = i === (calendar ? 2 : home ? 0 : 1),
                  c = on ? blue : gray;
                return (
                  <P
                    key={name}
                    disabled={i > 2}
                    accessibilityRole="tab"
                    accessibilityState={{
                      selected: on,
                      disabled: i > 2,
                    }}
                    onPress={() =>
                      i === 2
                        ? calendar
                          ? undefined
                          : schedule()
                        : go(i ? "list" : "home")
                    }
                    style={{ flex: 1, alignItems: "center" }}
                  >
                    <V
                      style={{
                        width: "87%",
                        maxWidth: 68,
                        height: short ? 48 : 57,
                        alignItems: "center",
                        justifyContent: "center",
                        gap: short ? 2 : 4,
                        backgroundColor: on ? "#EAF0FF" : "white",
                        borderRadius: 10,
                      }}
                    >
                      <Icon name={name} size={22} color={c} />
                      <T n={10} c={c} w={500}>
                        {
                          [
                            "홈",
                            "구독목록",
                            "결제 일정",
                            "OTT 탐색",
                            "환경 설정",
                          ][i]
                        }
                      </T>
                    </V>
                  </P>
                );
              })}
            </V>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
function Title({ label, back }: { label: string; back?: () => void }) {
  return (
    <V style={{ height: 54, alignItems: "center", justifyContent: "center" }}>
      {back && (
        <P
          onPress={back}
          accessibilityLabel="뒤로가기"
          style={{
            position: "absolute",
            left: 6,
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="chevron-left" size={24} color="black" />
        </P>
      )}
      <T n={18} w={500}>
        {label}
      </T>
    </V>
  );
}
