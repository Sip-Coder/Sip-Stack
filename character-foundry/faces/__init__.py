"""ComfyUI discovers this package under custom_nodes/sip_faces."""
from .nodes import FacePlate, FaceReview

NODE_CLASS_MAPPINGS = {"SipFacePlate": FacePlate, "SipFaceReview": FaceReview}
NODE_DISPLAY_NAME_MAPPINGS = {"SipFacePlate": "Sip • Landmark plate", "SipFaceReview": "Sip • Face review"}
