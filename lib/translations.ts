export type Language = "en" | "zh"

export const translations = {
  en: {
    // Counter line
    
    // Hero
    heroLine1: "Let the world move.",
    heroLine2: "Stay with yourself.",

    // Hero sub-line
    heroSubline1: "A quiet exit from the noise.",
    heroSubline2: "A while that belongs to you.",

    // Counter label - companionship under the number (no number, it annotates the count above)
    counterLabel: "chose to stay",
    
    // CTA
    signIn: "Sign in",
    
    // Time selection
    enterPrefix: "There’s no rush. You can choose to ",
    enterAction: "stay",
    enterSuffix: "",

    // Quiet time choices

    // Closing line
    
    // Trigger selection
    triggerQuestion: "What are you stepping away from?",
    triggerQuestionAfter: "What did you step away from?",
    chooseTimeTitle: "How long will you stay?",
    stayAWhile: "stay for a little while",
    stayLonger: "stay longer",
    setAside: "You can set this aside now",
    lightSettled: "The light has settled. Come back when you're ready.",
    imBack: "I'm back",
    triggers: {
      shortVideos: "the endless scroll",
      messages: "the messages",
      work: "the work",
      ai: "the noise on the screen",
      anxiety: "the anxiety",
      boredom: "the boredom",
      world: "the world",
    },
    
    // Timer
    timerTitle: "This time is yours",
    
    // Completion
    completionPrefix: "This was your",
    seeYourSpace: "See your space",
    backOutside: "Back to the world",
    lingerLead: "You can choose to",
    lingerAction: "let the stars linger",
    createMySpace: "Create My Space",
    
    // My Space
    mySpace: "My Space",
    mySpaceSubline: "this is your space",
    pausedForYourself: "you've paused for yourself",
    timesUnit: "times",
    traceTitle: "The light you've kept",
    traceCaption: "Each one is time you kept for yourself. The larger the glow, the longer you stayed.",
    enterMySpace: "Enter My Space",
    recentMoments: "recently",
    
    // Auth
    email: "Email address",
    password: "Password",
    confirmPassword: "Confirm password",
    enterButton: "Enter",
    createMySpaceButton: "Create My Space",
    noSpace: "No space yet?",
    haveSpace: "Have a space?",
    
    // Validation
    emailRequired: "Email is required",
    emailInvalid: "Please enter a valid email",
    passwordRequired: "Password is required",
    passwordTooShort: "Password must be at least 8 characters",
    passwordsMustMatch: "Passwords must match",
    
    // Auth success/error
    checkYourEmail: "Check your email",
    signUpFailed: "Failed to create account. Please try again.",
    invalidCredentials: "Email or password is incorrect.",
    emailNotConfirmed: "Please verify your email first.",
    signInFailed: "Failed to sign in. Please try again.",
    
    // Future features
    
    // Save messages
    savedToMySpace: "Saved to My Space",
    couldNotSave: "Could not save to My Space",
    
    // Misc
    back: "Back",
    close: "Close",
    noSessions: "Your first quiet moment will appear here.",
    block: "block",
    blocks: "blocks",
    or: "or",
  },
  zh: {
    // Counter line
    
    // Hero
    heroLine1: "让世界继续",
    heroLine2: "你回到自己",

    // Hero sub-line
    heroSubline1: "给自己一段只属于你的时间",
    heroSubline2: "",

    // Counter label - companionship under the number (no number, it annotates the count above)
    counterLabel: "把时间留给了自己",
    
    // CTA
    signIn: "登录",
    
    // Time selection
    enterPrefix: "这一次，你可以",
    enterAction: "选择",
    enterSuffix: "",

    // Quiet time choices

    // Closing line
    
    // Trigger selection
    triggerQuestion: "你想暂时离开什么？",
    triggerQuestionAfter: "刚才，你想暂时离开的是什么？",
    chooseTimeTitle: "你想停留多久？",
    stayAWhile: "待一小会儿",
    stayLonger: "待久一点",
    setAside: "可以把手机放在一边",
    lightSettled: "光走完了，什么时候回来都可以",
    imBack: "我回来了",
    triggers: {
      shortVideos: "刷不完的视频",
      messages: "回不完的消息",
      work: "忙不完的事",
      ai: "屏幕里的喧嚣",
      anxiety: "心里的焦虑",
      boredom: "无处安放的无聊",
      world: "外面的一切",
    },
    
    // Timer
    timerTitle: "这段时间属于你",
    
    // Completion
    completionPrefix: "这是属于你的",
    seeYourSpace: "看看你的空间",
    backOutside: "回到外面",
    lingerLead: "你可以选择",
    lingerAction: "让这一片星空继续",
    createMySpace: "创建我的空间",
    
    // My Space
    mySpace: "我的空间",
    mySpaceSubline: "这里是你的空间",
    pausedForYourself: "你为自己停下来过",
    timesUnit: "次",
    traceTitle: "你点亮过的时刻",
    traceCaption: "每一个点，都是你留给自己的一段独处；形状大的时候，你把更多的时间留给了自己",
    enterMySpace: "进入我的空间",
    recentMoments: "最近",
    
    // Auth
    email: "邮箱",
    password: "密码",
    confirmPassword: "确认密码",
    enterButton: "进入",
    createMySpaceButton: "创建我的空间",
    noSpace: "还没有空间？",
    haveSpace: "已有空间？",
    
    // Validation
    emailRequired: "请输入邮箱",
    emailInvalid: "请输入有效的邮箱地址",
    passwordRequired: "请输入密码",
    passwordTooShort: "密码至少需要 8 个字符",
    passwordsMustMatch: "两次密码不一致",
    
    // Auth success/error
    checkYourEmail: "查看你的邮箱",
    signUpFailed: "创建账号失败，请重试。",
    invalidCredentials: "邮箱或密码不正确。",
    emailNotConfirmed: "请先验证你的邮箱。",
    signInFailed: "登录失败，请重试。",
    
    // Future features
    
    // Save messages
    savedToMySpace: "已保存到我的空间",
    couldNotSave: "暂时无法保存到我的空间",
    
    // Misc
    back: "返回",
    close: "关闭",
    noSessions: "你的第一段独处，会出现在这里。",
    block: "次",
    blocks: "次",
    or: "或",
  },
} as const

export function getOrdinal(n: number, lang: Language): string {
  if (lang === "zh") {
    return `${n.toLocaleString()}`
  }
  const s = ["th", "st", "nd", "rd"]
  const v = n % 100
  return `${n.toLocaleString()}${s[(v - 20) % 10] || s[v] || s[0]} `
}

export function formatDuration(minutes: number, lang: Language): string {
  if (minutes < 60) {
    return lang === "en" ? `${minutes} minute${minutes === 1 ? "" : "s"}` : `${minutes} 分钟`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (lang === "en") {
    if (mins === 0) return `${hours} hour${hours > 1 ? "s" : ""}`
    return `${hours} hour${hours > 1 ? "s" : ""} ${mins} minute${mins === 1 ? "" : "s"}`
  }
  if (mins === 0) return `${hours} 小时`
  return `${hours} 小时 ${mins} 分钟`
}

// Format elapsed duration with seconds precision
export function formatElapsedDuration(totalSeconds: number, lang: Language): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (lang === "en") {
    // Under 1 minute: show seconds only
    if (hours === 0 && minutes === 0) {
      return `${seconds} second${seconds !== 1 ? "s" : ""}`
    }
    // Under 1 hour
    if (hours === 0) {
      if (seconds === 0) {
        return `${minutes} minute${minutes !== 1 ? "s" : ""}`
      }
      return `${minutes} minute${minutes !== 1 ? "s" : ""} ${seconds} second${seconds !== 1 ? "s" : ""}`
    }
    // 1 hour or more
    if (minutes === 0 && seconds === 0) {
      return `${hours} hour${hours !== 1 ? "s" : ""}`
    }
    if (seconds === 0) {
      return `${hours} hour${hours !== 1 ? "s" : ""} ${minutes} minute${minutes !== 1 ? "s" : ""}`
    }
    return `${hours} hour${hours !== 1 ? "s" : ""} ${minutes} minute${minutes !== 1 ? "s" : ""} ${seconds} second${seconds !== 1 ? "s" : ""}`
  }

  // Chinese
  // Under 1 minute: show seconds only
  if (hours === 0 && minutes === 0) {
    return `${seconds} 秒`
  }
  // Under 1 hour
  if (hours === 0) {
    if (seconds === 0) {
      return `${minutes} 分钟`
    }
    return `${minutes} 分 ${seconds} 秒`
  }
  // 1 hour or more
  if (minutes === 0 && seconds === 0) {
    return `${hours} 小时`
  }
  if (seconds === 0) {
    return `${hours} 小时 ${minutes} 分钟`
  }
  return `${hours} 小时 ${minutes} 分 ${seconds} 秒`
}
