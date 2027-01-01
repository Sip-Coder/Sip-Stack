# Following one face in a conversation

[Studio](https://sip-coder.github.io/Sip-Stack/#upgrades) · [Review index](../REVIEW.md) · [Camera check](../../../tools/check-upgrade-paired-portraits.py)

Choose **Split** and **Face** on [Jo](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-13). In the right pane, follow her glasses as she turns towards Fern. Swap to [Fern](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-academy/pedia_uni-12) to see the reply. Select **Full** to watch both people at the table.

![Jo before and after the camera change. The top split frames both people at the table. The bottom split centres Jo’s face.](media/paired-portraits.webp)

Previously, the portrait camera aimed between both guests. Zooming in could leave only the cups in the right pane. A portrait now centres on the selected person’s moving eyes, with an initial angle from their side of the table. The camera applies the same zoom and manual orbit in both panes. A pan stays relative to the face. This changes the framing of the comparison and leaves the actors’ expressions and sight lines alone.

The test follows 16 seated campus appearances, 12 at counters and receiving desks, four in the Village and two in the Sip Equip coffee room. It checks the eye position in the rendered right pane after stepping, zooming and switching between Split and Upgrade. It also checks that returning to Split restores the zoom. At checkout, the initial view is offset from the line between the two speakers. Their eyes must remain more than 32 cm apart when projected onto the camera plane, measured at the scale of the scene. This catches the case where the cashier blocked the customer’s face.

The camera follows the face through its movements. A raised hand, a passing object or the other person can obscure it, especially when orbiting behind the partner.
