from __future__ import annotations

from typing import Any

from docker.types import IPAMConfig, IPAMPool

from app.utils.logger import logger


class DockerResourcesMixin:
    """Volumes, networks, images, and system prune operations for DockerService."""

    api: Any

    def list_volumes(self) -> list[dict[str, Any]]:
        raw = self.api.volumes()
        volumes = raw.get("Volumes") or []
        containers = self.api.containers(all=True)
        volume_usage: dict[str, list[dict[str, str]]] = {}
        for c in containers:
            c_name = (c.get("Names") or [""])[0].lstrip("/")
            c_id = c.get("Id", "")[:12]
            for mount in c.get("Mounts", []):
                v_name = mount.get("Name")
                if v_name:
                    volume_usage.setdefault(v_name, []).append({"id": c_id, "name": c_name})

        result = []
        for v in volumes:
            name = v.get("Name", "")
            result.append(
                {
                    "name": name,
                    "driver": v.get("Driver", "local"),
                    "mountpoint": v.get("Mountpoint", ""),
                    "createdAt": v.get("CreatedAt", ""),
                    "labels": v.get("Labels") or {},
                    "scope": v.get("Scope", "local"),
                    "options": v.get("Options") or {},
                    "usedBy": volume_usage.get(name, []),
                    "inUse": len(volume_usage.get(name, [])) > 0,
                }
            )
        return result

    def get_volume(self, name: str) -> dict[str, Any]:
        v = self.api.inspect_volume(name)
        containers = self.api.containers(all=True)
        used_by = []
        for c in containers:
            c_name = (c.get("Names") or [""])[0].lstrip("/")
            c_id = c.get("Id", "")[:12]
            for mount in c.get("Mounts", []):
                if mount.get("Name") == name:
                    used_by.append({"id": c_id, "name": c_name})

        return {
            "name": v.get("Name", name),
            "driver": v.get("Driver", "local"),
            "mountpoint": v.get("Mountpoint", ""),
            "createdAt": v.get("CreatedAt", ""),
            "labels": v.get("Labels") or {},
            "scope": v.get("Scope", "local"),
            "options": v.get("Options") or {},
            "usedBy": used_by,
            "inUse": len(used_by) > 0,
        }

    def create_volume(
        self,
        name: str | None = None,
        driver: str = "local",
        driver_opts: dict[str, str] | None = None,
        labels: dict[str, str] | None = None,
    ) -> dict[str, Any]:
        v = self.api.create_volume(
            name=name,
            driver=driver,
            driver_opts=driver_opts or {},
            labels=labels or {},
        )
        return self.get_volume(v.get("Name") or (name or ""))

    def remove_volume(self, name: str, force: bool = False) -> None:
        self.api.remove_volume(name, force=force)

    def prune_volumes(self, filters: dict[str, Any] | None = None) -> dict[str, Any]:
        result = self.api.prune_volumes(filters=filters)
        return {
            "volumesDeleted": result.get("VolumesDeleted") or [],
            "spaceReclaimed": result.get("SpaceReclaimed", 0),
        }

    # --- Networks Management ---

    def list_networks(self) -> list[dict[str, Any]]:
        raw = self.api.networks()
        result = []
        for net in raw:
            containers = net.get("Containers") or {}
            connected = [
                {
                    "id": cid[:12],
                    "name": info.get("Name", ""),
                    "ipv4Address": info.get("IPv4Address", ""),
                }
                for cid, info in containers.items()
            ]
            ipam = net.get("IPAM") or {}
            configs = ipam.get("Config") or []
            subnet = configs[0].get("Subnet", "") if configs else ""
            gateway = configs[0].get("Gateway", "") if configs else ""

            result.append(
                {
                    "id": net.get("Id", "")[:12],
                    "fullId": net.get("Id", ""),
                    "name": net.get("Name", ""),
                    "driver": net.get("Driver", ""),
                    "scope": net.get("Scope", "local"),
                    "internal": net.get("Internal", False),
                    "attachable": net.get("Attachable", False),
                    "subnet": subnet,
                    "gateway": gateway,
                    "labels": net.get("Labels") or {},
                    "containers": connected,
                    "containerCount": len(connected),
                    "created": net.get("Created", ""),
                }
            )
        return result

    def get_network(self, network_id: str) -> dict[str, Any]:
        net = self.api.inspect_network(network_id)
        containers = net.get("Containers") or {}
        connected = [
            {
                "id": cid[:12],
                "name": info.get("Name", ""),
                "ipv4Address": info.get("IPv4Address", ""),
            }
            for cid, info in containers.items()
        ]
        ipam = net.get("IPAM") or {}
        configs = ipam.get("Config") or []
        subnet = configs[0].get("Subnet", "") if configs else ""
        gateway = configs[0].get("Gateway", "") if configs else ""

        return {
            "id": net.get("Id", "")[:12],
            "fullId": net.get("Id", ""),
            "name": net.get("Name", ""),
            "driver": net.get("Driver", ""),
            "scope": net.get("Scope", "local"),
            "internal": net.get("Internal", False),
            "attachable": net.get("Attachable", False),
            "subnet": subnet,
            "gateway": gateway,
            "labels": net.get("Labels") or {},
            "containers": connected,
            "containerCount": len(connected),
            "created": net.get("Created", ""),
        }

    def create_network(
        self,
        name: str,
        driver: str = "bridge",
        internal: bool = False,
        attachable: bool = True,
        labels: dict[str, str] | None = None,
        subnet: str | None = None,
        gateway: str | None = None,
    ) -> dict[str, Any]:
        ipam_config = None
        if subnet:
            ipam_config = IPAMConfig(pool_configs=[IPAMPool(subnet=subnet, gateway=gateway)])

        net = self.api.create_network(
            name=name,
            driver=driver,
            internal=internal,
            attachable=attachable,
            labels=labels or {},
            ipam=ipam_config,
        )
        return self.get_network(net.get("Id", ""))

    def remove_network(self, network_id: str) -> None:
        self.api.remove_network(network_id)

    def connect_network(
        self,
        network_id: str,
        container_id: str,
        ipv4_address: str | None = None,
    ) -> None:
        self.api.connect_container_to_network(
            container=container_id,
            net_id=network_id,
            ipv4_address=ipv4_address,
        )

    def disconnect_network(
        self,
        network_id: str,
        container_id: str,
        force: bool = False,
    ) -> None:
        self.api.disconnect_container_from_network(
            container=container_id,
            net_id=network_id,
            force=force,
        )

    def prune_networks(self, filters: dict[str, Any] | None = None) -> dict[str, Any]:
        result = self.api.prune_networks(filters=filters)
        return {
            "networksDeleted": result.get("NetworksDeleted") or [],
        }

    def list_images(self) -> list[dict[str, Any]]:
        images = self.client.images.list()
        results = []
        for img in images:
            tags = img.tags or []
            size = img.attrs.get("Size", 0)
            created = img.attrs.get("Created", "")
            results.append(
                {
                    "id": img.short_id,
                    "fullId": img.id,
                    "tags": tags,
                    "primaryTag": tags[0] if tags else "<none>:<none>",
                    "size": size,
                    "created": created,
                }
            )
        return results

    def search_hub_images(self, term: str) -> list[dict[str, Any]]:
        clean_term = term.strip()
        if not clean_term:
            return []
        try:
            results = self.client.images.search(term=clean_term)
            formatted = []
            for item in results:
                formatted.append(
                    {
                        "name": item.get("name"),
                        "description": item.get("description", ""),
                        "isOfficial": item.get("is_official", False),
                        "isAutomated": item.get("is_automated", False),
                        "starCount": item.get("star_count", 0),
                    }
                )
            return formatted
        except Exception as exc:
            logger.warning("Failed to search docker hub images: %s", exc)
            return []

    def pull_image(self, image: str) -> dict[str, Any]:
        return self._ensure_image(image, pull_image=True)

    def remove_image(self, image_id: str, force: bool = False) -> dict[str, Any]:
        self.client.images.remove(image=image_id, force=force)
        return {"id": image_id, "deleted": True}

    def prune_images(self, filters: dict[str, Any] | None = None) -> dict[str, Any]:
        result = self.api.prune_images(filters=filters)
        return {
            "imagesDeleted": result.get("ImagesDeleted") or [],
            "spaceReclaimed": result.get("SpaceReclaimed", 0),
        }

    # --- System Management ---

    def prune_system(
        self,
        containers: bool = True,
        images: bool = True,
        volumes: bool = False,
        networks: bool = False,
        filters: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        total_space_reclaimed = 0
        containers_deleted: list[str] = []
        images_deleted: list[dict[str, Any]] = []
        volumes_deleted: list[str] = []
        networks_deleted: list[str] = []

        if containers:
            c_res = self.prune_containers(filters=filters)
            containers_deleted = c_res.get("containersDeleted", [])
            total_space_reclaimed += c_res.get("spaceReclaimed", 0)

        if images:
            i_res = self.prune_images(filters=filters)
            images_deleted = i_res.get("imagesDeleted", [])
            total_space_reclaimed += i_res.get("spaceReclaimed", 0)

        if volumes:
            v_res = self.prune_volumes(filters=filters)
            volumes_deleted = v_res.get("volumesDeleted", [])
            total_space_reclaimed += v_res.get("spaceReclaimed", 0)

        if networks:
            n_res = self.prune_networks(filters=filters)
            networks_deleted = n_res.get("networksDeleted", [])

        return {
            "containersDeleted": containers_deleted,
            "imagesDeleted": images_deleted,
            "volumesDeleted": volumes_deleted,
            "networksDeleted": networks_deleted,
            "spaceReclaimed": total_space_reclaimed,
        }
