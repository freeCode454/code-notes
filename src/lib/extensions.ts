import StarterKit from "@tiptap/starter-kit";
export const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: { openOnClick: false, autolink: false },
  }),
];
