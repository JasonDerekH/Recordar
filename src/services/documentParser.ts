export async function extractText(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "txt") {
    return file.text();
  }

  if (extension === "docx") {
    const mammoth = (await import("mammoth/mammoth.browser")).default;
    const result = await mammoth.extractRawText({
      arrayBuffer: await file.arrayBuffer(),
    });
    return result.value;
  }

  throw new Error("Unsupported file type. Please choose a TXT or DOCX file.");
}
