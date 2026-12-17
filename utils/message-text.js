module.exports = function messageText({ message, text }) {
  const interactive =
    message.interactiveResponseMessage?.nativeFlowResponseMessage;
  if (interactive) {
    try {
      const { id } = JSON.parse(interactive.paramsJson);
      return typeof id === "string" ? id : "";
    } catch {
      return "";
    }
  }
  const body =
    message.conversation ??
    message.extendedTextMessage?.text ??
    message.imageMessage?.caption ??
    message.videoMessage?.caption ??
    message.documentMessage?.caption ??
    message.buttonsResponseMessage?.selectedButtonId ??
    message.listResponseMessage?.singleSelectReply?.selectedRowId ??
    message.templateButtonReplyMessage?.selectedId ??
    message.stickerMessage?.fileSha256?.toString("base64") ??
    text;
  return typeof body === "string" ? body : "";
};
