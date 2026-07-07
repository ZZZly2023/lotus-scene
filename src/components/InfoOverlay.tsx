interface InfoOverlayProps {
  text: string;
}

export function InfoOverlay({ text }: InfoOverlayProps) {
  return (
    <div id="info">
      <span>{text}</span>
    </div>
  );
}
