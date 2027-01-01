"""ComfyUI entry point. Torch is only needed when executing the node."""


class SipMaterial:
    CATEGORY = "Sip/Materials"
    FUNCTION = "generate"
    RETURN_TYPES = ("IMAGE",) * 4
    RETURN_NAMES = ("base", "normal", "orm", "height")

    @classmethod
    def INPUT_TYPES(cls):
        from .spec import SURFACES, TIERS
        return {"required": {"surface": (list(SURFACES),),
                             "tier": (list(TIERS),),
                             "seed": ("INT", {"default": 6, "min": 0, "max": 2**32 - 1})}}

    def generate(self, surface, tier, seed):
        import torch
        from .tiles import maps
        data = maps(surface, tier, seed)
        result = []
        for key in self.RETURN_NAMES:
            image = torch.as_tensor(data[key], dtype=torch.float32)
            if image.ndim == 2:
                image = image.unsqueeze(-1).expand(-1, -1, 3)
            result.append(image.unsqueeze(0))
        return tuple(result)


NODE_CLASS_MAPPINGS = {"SipMaterial": SipMaterial}
NODE_DISPLAY_NAME_MAPPINGS = {"SipMaterial": "Sip • Periodic PBR"}
