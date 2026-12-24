import React from "react";

/** "… {contract} …" kalıbındaki yer tutucuların yerine verilen öğeleri koyar. */
export function withLinks(text: string, parts: Record<string, React.ReactNode>): React.ReactNode[] {
  return text.split(/(\{\w+\})/).map((piece, i) => {
    const key = /^\{(\w+)\}$/.exec(piece)?.[1];
    return <React.Fragment key={i}>{key && key in parts ? parts[key] : piece}</React.Fragment>;
  });
}
