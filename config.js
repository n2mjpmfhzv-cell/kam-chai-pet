/* 電子寵物金仔同花仔 — 設定檔（範本）
   唔好喺呢度打真 token 或者密碼！
   主人要用 setup.html 喺自己部電腦生成正式嘅 config.js，再上載取代呢個檔案。
   正式版本入面只有加密咗嘅 token，唔會有明文 token，唔會有密碼。 */
window.PET_CONFIG = {
  owner: "",          // GitHub 用戶名，例如 "chow"
  repo: "",           // repo 名，例如 "kam-chai-pet"
  branch: "pet-state", // 存狀態嘅 branch，唔好改做 main
  statePath: "state.json",
  encryptedToken: null // setup.html 生成嘅加密 token，唔好自己打明文
};
