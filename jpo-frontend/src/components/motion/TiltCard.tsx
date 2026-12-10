import type { PointerEvent, ReactNode } from "react";
import { m as motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

type TiltCardProps = {
	children: ReactNode;
	className?: string;
	/** Inclinaison maximale en degrés */
	amount?: number;
};

/** Carte qui s'incline légèrement vers la souris, avec un ressort amorti. */
export function TiltCard({ children, className, amount = 6 }: TiltCardProps) {
	const reduit = useReducedMotion();
	const px = useMotionValue(0);
	const py = useMotionValue(0);
	const x = useSpring(px, { stiffness: 180, damping: 22 });
	const y = useSpring(py, { stiffness: 180, damping: 22 });
	const rotateY = useTransform(x, [-0.5, 0.5], [-amount, amount]);
	const rotateX = useTransform(y, [-0.5, 0.5], [amount, -amount]);

	function bouger(e: PointerEvent<HTMLDivElement>) {
		if (reduit || e.pointerType !== "mouse") return;
		const r = e.currentTarget.getBoundingClientRect();
		px.set((e.clientX - r.left) / r.width - 0.5);
		py.set((e.clientY - r.top) / r.height - 0.5);
	}

	function reinitialiser() {
		px.set(0);
		py.set(0);
	}

	return (
		<motion.div
			className={className}
			onPointerMove={bouger}
			onPointerLeave={reinitialiser}
			style={reduit ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
		>
			{children}
		</motion.div>
	);
}
