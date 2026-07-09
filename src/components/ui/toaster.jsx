import { useToast } from "@/components/ui/use-toast";
import { ToastProvider, ToastViewport } from "@/components/ui/toast";
import ToastItem from "@/components/ui/ToastItem";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(({ id, title, description, action, open, variant }) => (
        <ToastItem
          key={id}
          id={id}
          title={title}
          description={description}
          action={action}
          open={open}
          variant={variant}
        />
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}