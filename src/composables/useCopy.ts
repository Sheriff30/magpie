import { ref } from 'vue';

/** Copies a text, and says so for a moment. */
export function useCopy() {
  const wasCopied = ref(false);
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    wasCopied.value = true;
    setTimeout(() => (wasCopied.value = false), 2000);
  };
  return { wasCopied, copy };
}
