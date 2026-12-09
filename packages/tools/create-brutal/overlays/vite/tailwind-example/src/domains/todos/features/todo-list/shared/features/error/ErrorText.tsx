type TitleErrorProps = {
  id: string;
  error: string | undefined;
};

export function ErrorText({ id, error }: TitleErrorProps) {
  if (error === undefined) return null;
  return (
    <p id={`${id}-error`} role="alert" className="basis-full chip bg-pink">
      {error}
    </p>
  );
}
